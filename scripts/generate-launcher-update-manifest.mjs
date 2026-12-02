import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = fs.realpathSync(path.resolve(__dirname, '..'));

console.log('[generate-updater-feed] Generating meCraft Launcher Auto-Updater Manifest...');

// 1. Read Launcher package.json
const launcherPkgPath = path.join(rootDir, 'apps', 'mecraft-launcher', 'package.json');
const launcherPkg = JSON.parse(fs.readFileSync(launcherPkgPath, 'utf-8'));
const version = launcherPkg.version || '1.0.12';

// 2. Read catalog/registry.json for Windows installer metadata
const registryPath = path.join(rootDir, 'catalog', 'registry.json');
const registry = JSON.parse(fs.readFileSync(registryPath, 'utf-8'));
const mecraftProduct = (registry.products || []).find((p) => p.id === 'mecraft');

if (!mecraftProduct) {
  throw new Error('[generate-updater-feed] mecraft product not found in catalog/registry.json');
}

const winChannel = (mecraftProduct.channels || []).find(
  (c) => c.platform === 'windows' && (c.type === 'windows-exe' || c.type === 'windows-msi'),
);

if (!winChannel) {
  throw new Error('[generate-updater-feed] Windows installer channel not found in catalog/registry.json');
}

const installerUrl = winChannel.url;
const installerSize = winChannel.sizeBytes || 95359872;
const installerSha256 = winChannel.sha256;
const installerThumbprint = '0000000000000000000000000000000000000000';

const updatesDir = path.join(rootDir, 'public', 'updates', 'launcher');
fs.mkdirSync(updatesDir, { recursive: true });

const manifestPath = path.join(updatesDir, 'stable.json');
const sigPath = `${manifestPath}.sig`;
if (winChannel.manualOnly === true || (winChannel.version !== version && `${winChannel.version}.0` !== version)) {
  if (!fs.existsSync(manifestPath) || !fs.existsSync(sigPath)) {
    throw new Error('Cannot generate a stable update before publishing the matching Windows installer.');
  }
  console.log('[generate-updater-feed] Preserving the published feed for a manual download or an unpublished Launcher version.');
  process.exit(0);
}
const manifest = {
  version,
  channel: 'stable',
  notes: `meCraft ${version.replace(/^(\d+\.\d+)\.0$/, '$1')} - Official release with unified Windows installer and Google PKCE authentication.`,
  pub_date: new Date().toISOString(),
  platforms: {
    'windows-x86_64': {
      url: installerUrl,
      signature: '',
      size: installerSize,
      sha256: installerSha256,
      publisher_thumbprint: installerThumbprint,
    },
  },
};

// 3. Locate private signing key
const localAppData = process.env.LOCALAPPDATA || (process.env.USERPROFILE ? path.join(process.env.USERPROFILE, 'AppData', 'Local') : '');
const defaultKeyPath = localAppData ? path.join(localAppData, 'meCraft-dev', 'signing', 'launcher-preview.key') : '';
const defaultPwPath = localAppData ? path.join(localAppData, 'meCraft-dev', 'signing', 'launcher-preview.password') : '';

const keyPath = process.env.TAURI_SIGNING_PRIVATE_KEY_PATH || defaultKeyPath;
let password = process.env.TAURI_SIGNING_PRIVATE_KEY_PASSWORD || '';

if (!password && defaultPwPath && fs.existsSync(defaultPwPath)) {
  try {
    password = fs.readFileSync(defaultPwPath, 'utf-8').trim();
  } catch {
    // Non-fatal if unreadable
  }
}

if (keyPath && fs.existsSync(keyPath)) {
  // Write fresh manifest and sign it with private key
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf-8');
  console.log(`[generate-updater-feed] Wrote manifest to ${manifestPath}`);
  console.log(`[generate-updater-feed] Signing manifest with key: ${keyPath}`);
  const pwArg = password ? `-p "${password}"` : '';
  const signCmd = `npx @tauri-apps/cli signer sign -f "${keyPath}" ${pwArg} --app-version "${version}" "${manifestPath}"`;
  try {
    execSync(signCmd, { cwd: rootDir, stdio: 'inherit' });
    console.log(`[generate-updater-feed] Signature generated at ${sigPath}`);
  } catch (err) {
    console.error(`[generate-updater-feed] Error signing manifest: ${err.message}`);
    process.exit(1);
  }
} else {
  if (fs.existsSync(manifestPath) && fs.existsSync(sigPath)) {
    console.log(`[generate-updater-feed] Private key not present in environment; retaining existing signed ${manifestPath} and ${sigPath}`);
  } else {
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf-8');
    console.warn(`[generate-updater-feed] Warning: Private key not found; wrote unsigned manifest to ${manifestPath}`);
  }
}

console.log('[generate-updater-feed] Auto-updater feed generation complete.');
