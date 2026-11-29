use aes_gcm::aead::{Aead, KeyInit};
use aes_gcm::{Aes256Gcm, Nonce};
use rusqlite::{params, Connection};
use sha2::{Digest, Sha256};
use std::path::PathBuf;
use std::time::{SystemTime, UNIX_EPOCH};

const SALT: &[u8] = b"mecraft-entitlements-storage-v1";

#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct AccountEntitlementsPayload {
    pub user_id: String,
    pub email: String,
    pub tier: String,
    pub full_name: Option<String>,
    pub avatar_url: Option<String>,
    pub storage_used_bytes: u64,
    pub storage_limit_bytes: u64,
    pub studios_json: String,
    pub features_json: String,
    pub synced_at: u64,
    pub expires_at: u64,
    pub offline_grace_until: u64,
    pub hmac_signature: String,
    pub access_token: Option<String>,
    pub refresh_token: Option<String>,
    #[serde(default)]
    pub is_offline_valid: bool,
}

fn current_timestamp_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0)
}

fn derive_machine_key() -> [u8; 32] {
    let mut hasher = Sha256::new();
    hasher.update(SALT);

    #[cfg(windows)]
    {
        let guid = windows_registry::LOCAL_MACHINE
            .open(r"SOFTWARE\Microsoft\Cryptography")
            .and_then(|key| key.get_string("MachineGuid"))
            .unwrap_or_else(|_| "mecraft-default-win-guid".into());
        hasher.update(guid.as_bytes());
    }

    if let Ok(user) = std::env::var("USERNAME").or_else(|_| std::env::var("USER")) {
        hasher.update(user.as_bytes());
    }

    let result = hasher.finalize();
    let mut key = [0u8; 32];
    key.copy_from_slice(&result);
    key
}

fn encrypt_vault_data(plaintext: &[u8], key: &[u8; 32]) -> Result<(Vec<u8>, Vec<u8>), String> {
    let cipher = Aes256Gcm::new_from_slice(key).map_err(|e| e.to_string())?;

    // Create a deterministic 12-byte nonce based on timestamp and hash of payload
    let mut nonce_hasher = Sha256::new();
    nonce_hasher.update(&current_timestamp_ms().to_be_bytes());
    nonce_hasher.update(plaintext);
    let nonce_hash = nonce_hasher.finalize();
    let nonce_bytes = &nonce_hash[0..12];
    let nonce = Nonce::from_slice(nonce_bytes);

    let ciphertext = cipher
        .encrypt(nonce, plaintext)
        .map_err(|e| format!("Encryption error: {e}"))?;

    Ok((nonce_bytes.to_vec(), ciphertext))
}

fn decrypt_vault_data(
    nonce_bytes: &[u8],
    ciphertext: &[u8],
    key: &[u8; 32],
) -> Result<Vec<u8>, String> {
    if nonce_bytes.len() != 12 {
        return Err("Invalid nonce length".into());
    }
    let cipher = Aes256Gcm::new_from_slice(key).map_err(|e| e.to_string())?;
    let nonce = Nonce::from_slice(nonce_bytes);

    cipher
        .decrypt(nonce, ciphertext)
        .map_err(|e| format!("Decryption error: {e}"))
}

pub fn get_storage_dir() -> PathBuf {
    if let Ok(local_app_data) = std::env::var("LOCALAPPDATA") {
        PathBuf::from(local_app_data).join("meCraft").join("storage")
    } else if let Ok(home) = std::env::var("USERPROFILE").or_else(|_| std::env::var("HOME")) {
        PathBuf::from(home).join(".mecraft").join("storage")
    } else {
        std::env::temp_dir().join("meCraft").join("storage")
    }
}

pub fn get_database_path() -> PathBuf {
    get_storage_dir().join("entitlements.db")
}

pub fn open_database(path: &std::path::Path) -> Result<Connection, String> {
    if let Some(parent) = path.parent() {
        let _ = std::fs::create_dir_all(parent);
    }
    let conn = Connection::open(path).map_err(|e| format!("Failed to open SQLite database: {e}"))?;

    conn.execute_batch(
        "CREATE TABLE IF NOT EXISTS account_entitlements (
            user_id TEXT PRIMARY KEY,
            email TEXT NOT NULL,
            tier TEXT NOT NULL,
            full_name TEXT,
            avatar_url TEXT,
            storage_used_bytes INTEGER NOT NULL,
            storage_limit_bytes INTEGER NOT NULL,
            studios_json TEXT NOT NULL,
            features_json TEXT NOT NULL,
            synced_at INTEGER NOT NULL,
            expires_at INTEGER NOT NULL,
            offline_grace_until INTEGER NOT NULL,
            hmac_signature TEXT NOT NULL,
            updated_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS secure_vault (
            vault_key TEXT PRIMARY KEY,
            nonce BLOB NOT NULL,
            ciphertext BLOB NOT NULL,
            updated_at INTEGER NOT NULL
        );",
    )
    .map_err(|e| format!("Failed to initialize database schema: {e}"))?;

    Ok(conn)
}

#[tauri::command]
pub fn save_account_entitlements(payload: AccountEntitlementsPayload) -> Result<(), String> {
    let db_path = get_database_path();
    let mut conn = open_database(&db_path)?;
    let now = current_timestamp_ms();

    let tx = conn
        .transaction()
        .map_err(|e| format!("Failed to start transaction: {e}"))?;

    tx.execute(
        "INSERT INTO account_entitlements (
            user_id, email, tier, full_name, avatar_url,
            storage_used_bytes, storage_limit_bytes,
            studios_json, features_json,
            synced_at, expires_at, offline_grace_until,
            hmac_signature, updated_at
        ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14)
        ON CONFLICT(user_id) DO UPDATE SET
            email = excluded.email,
            tier = excluded.tier,
            full_name = excluded.full_name,
            avatar_url = excluded.avatar_url,
            storage_used_bytes = excluded.storage_used_bytes,
            storage_limit_bytes = excluded.storage_limit_bytes,
            studios_json = excluded.studios_json,
            features_json = excluded.features_json,
            synced_at = excluded.synced_at,
            expires_at = excluded.expires_at,
            offline_grace_until = excluded.offline_grace_until,
            hmac_signature = excluded.hmac_signature,
            updated_at = excluded.updated_at;",
        params![
            payload.user_id,
            payload.email,
            payload.tier,
            payload.full_name,
            payload.avatar_url,
            payload.storage_used_bytes as i64,
            payload.storage_limit_bytes as i64,
            payload.studios_json,
            payload.features_json,
            payload.synced_at as i64,
            payload.expires_at as i64,
            payload.offline_grace_until as i64,
            payload.hmac_signature,
            now as i64,
        ],
    )
    .map_err(|e| format!("Failed to write account entitlements: {e}"))?;

    // Encrypt and store tokens in secure_vault if provided
    if payload.access_token.is_some() || payload.refresh_token.is_some() {
        let key = derive_machine_key();
        let tokens_json = serde_json::json!({
            "accessToken": payload.access_token,
            "refreshToken": payload.refresh_token,
            "userId": payload.user_id,
        });
        let (nonce, ciphertext) =
            encrypt_vault_data(tokens_json.to_string().as_bytes(), &key)?;

        tx.execute(
            "INSERT INTO secure_vault (vault_key, nonce, ciphertext, updated_at)
            VALUES (?1, ?2, ?3, ?4)
            ON CONFLICT(vault_key) DO UPDATE SET
                nonce = excluded.nonce,
                ciphertext = excluded.ciphertext,
                updated_at = excluded.updated_at;",
            params!["auth_tokens", nonce, ciphertext, now as i64],
        )
        .map_err(|e| format!("Failed to write secure vault: {e}"))?;
    }

    tx.commit()
        .map_err(|e| format!("Failed to commit transaction: {e}"))?;

    Ok(())
}

#[tauri::command]
pub fn load_account_entitlements() -> Result<Option<AccountEntitlementsPayload>, String> {
    let db_path = get_database_path();
    if !db_path.exists() {
        return Ok(None);
    }
    let conn = open_database(&db_path)?;
    let now = current_timestamp_ms();

    let mut stmt = conn
        .prepare(
            "SELECT user_id, email, tier, full_name, avatar_url,
                    storage_used_bytes, storage_limit_bytes,
                    studios_json, features_json,
                    synced_at, expires_at, offline_grace_until,
                    hmac_signature
             FROM account_entitlements
             ORDER BY updated_at DESC
             LIMIT 1;",
        )
        .map_err(|e| format!("Failed to query entitlements: {e}"))?;

    let mut rows = stmt
        .query([])
        .map_err(|e| format!("Failed to execute query: {e}"))?;

    let Some(row) = rows.next().map_err(|e| format!("Row error: {e}"))? else {
        return Ok(None);
    };

    let user_id: String = row.get(0).map_err(|e| e.to_string())?;
    let email: String = row.get(1).map_err(|e| e.to_string())?;
    let tier: String = row.get(2).map_err(|e| e.to_string())?;
    let full_name: Option<String> = row.get(3).ok();
    let avatar_url: Option<String> = row.get(4).ok();
    let storage_used_bytes: i64 = row.get(5).unwrap_or(0);
    let storage_limit_bytes: i64 = row.get(6).unwrap_or(104857600);
    let studios_json: String = row.get(7).map_err(|e| e.to_string())?;
    let features_json: String = row.get(8).map_err(|e| e.to_string())?;
    let synced_at: i64 = row.get(9).unwrap_or(0);
    let expires_at: i64 = row.get(10).unwrap_or(0);
    let offline_grace_until: i64 = row.get(11).unwrap_or(0);
    let hmac_signature: String = row.get(12).map_err(|e| e.to_string())?;

    // Attempt to load and decrypt tokens from secure_vault
    let key = derive_machine_key();
    let mut access_token = None;
    let mut refresh_token = None;

    if let Ok(mut vault_stmt) = conn.prepare("SELECT nonce, ciphertext FROM secure_vault WHERE vault_key = 'auth_tokens';") {
        if let Ok(mut vault_rows) = vault_stmt.query([]) {
            if let Ok(Some(vault_row)) = vault_rows.next() {
                let nonce: Vec<u8> = vault_row.get(0).unwrap_or_default();
                let ciphertext: Vec<u8> = vault_row.get(1).unwrap_or_default();
                if let Ok(plaintext) = decrypt_vault_data(&nonce, &ciphertext, &key) {
                    if let Ok(json) = serde_json::from_slice::<serde_json::Value>(&plaintext) {
                        access_token = json["accessToken"].as_str().map(|s| s.to_string());
                        refresh_token = json["refreshToken"].as_str().map(|s| s.to_string());
                    }
                }
            }
        }
    }

    let is_offline_valid = (now as i64) <= offline_grace_until;

    Ok(Some(AccountEntitlementsPayload {
        user_id,
        email,
        tier,
        full_name,
        avatar_url,
        storage_used_bytes: storage_used_bytes as u64,
        storage_limit_bytes: storage_limit_bytes as u64,
        studios_json,
        features_json,
        synced_at: synced_at as u64,
        expires_at: expires_at as u64,
        offline_grace_until: offline_grace_until as u64,
        hmac_signature,
        access_token,
        refresh_token,
        is_offline_valid,
    }))
}

#[tauri::command]
pub fn clear_account_entitlements() -> Result<(), String> {
    let db_path = get_database_path();
    if !db_path.exists() {
        return Ok(());
    }
    let conn = open_database(&db_path)?;
    conn.execute_batch(
        "DELETE FROM account_entitlements;
         DELETE FROM secure_vault;",
    )
    .map_err(|e| format!("Failed to clear entitlements: {e}"))?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_aes_gcm_encryption_roundtrip() {
        let key = derive_machine_key();
        let sample = b"secret_access_token_12345_meCraft";
        let (nonce, ciphertext) = encrypt_vault_data(sample, &key).expect("encryption succeeds");
        assert_ne!(ciphertext, sample);
        let decrypted = decrypt_vault_data(&nonce, &ciphertext, &key).expect("decryption succeeds");
        assert_eq!(decrypted, sample);
    }

    #[test]
    fn test_sqlite_entitlements_crud() {
        let temp = tempfile::tempdir().unwrap();
        let db_path = temp.path().join("test_entitlements.db");
        let conn = open_database(&db_path).unwrap();

        let now = current_timestamp_ms();
        let payload = AccountEntitlementsPayload {
            user_id: "usr_unit_test".into(),
            email: "tester@mecraft.dev".into(),
            tier: "pro_monthly".into(),
            full_name: Some("Unit Tester".into()),
            avatar_url: None,
            storage_used_bytes: 1024,
            storage_limit_bytes: 10737418240,
            studios_json: r#"{"mepdf":{"unlocked":true}}"#.into(),
            features_json: r#"{"feature:4k_render":true}"#.into(),
            synced_at: now,
            expires_at: now + 30 * 86400 * 1000,
            offline_grace_until: now + 30 * 86400 * 1000,
            hmac_signature: "sig_abc123".into(),
            access_token: Some("jwt_token_val".into()),
            refresh_token: Some("refresh_token_val".into()),
            is_offline_valid: true,
        };

        // Manual save using conn to test logic
        let key = derive_machine_key();
        let tokens_json = serde_json::json!({
            "accessToken": payload.access_token,
            "refreshToken": payload.refresh_token,
        });
        let (nonce, ciphertext) = encrypt_vault_data(tokens_json.to_string().as_bytes(), &key).unwrap();

        conn.execute(
            "INSERT INTO account_entitlements VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14)",
            params![
                payload.user_id,
                payload.email,
                payload.tier,
                payload.full_name,
                payload.avatar_url,
                payload.storage_used_bytes as i64,
                payload.storage_limit_bytes as i64,
                payload.studios_json,
                payload.features_json,
                payload.synced_at as i64,
                payload.expires_at as i64,
                payload.offline_grace_until as i64,
                payload.hmac_signature,
                now as i64,
            ],
        ).unwrap();

        conn.execute(
            "INSERT INTO secure_vault VALUES (?1, ?2, ?3, ?4)",
            params!["auth_tokens", nonce, ciphertext, now as i64],
        ).unwrap();

        // Query back
        let (email, tier, decrypted_token): (String, String, String) = conn
            .query_row(
                "SELECT e.email, e.tier, v.ciphertext FROM account_entitlements e
                 JOIN secure_vault v ON v.vault_key = 'auth_tokens' WHERE e.user_id = ?1",
                params![payload.user_id],
                |row| {
                    let e: String = row.get(0)?;
                    let t: String = row.get(1)?;
                    let c: Vec<u8> = row.get(2)?;
                    Ok((e, t, String::from_utf8_lossy(&c).to_string()))
                },
            )
            .unwrap();

        assert_eq!(email, "tester@mecraft.dev");
        assert_eq!(tier, "pro_monthly");
        assert!(!decrypted_token.is_empty());
    }
}
