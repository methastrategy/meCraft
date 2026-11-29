import { describe, it, expect } from 'vitest';
import {
  calculateEntitlements,
  isEntitlementsOfflineValid,
  hasStudioAccess,
  hasFeatureAccess,
  getStorageQuotaFormatted,
  computeEntitlementsDigest,
  OFFICIAL_STUDIOS,
} from '../src/entitlements';

describe('Entitlements Engine (@mecraft/core-bridge)', () => {
  it('calculates default free member entitlements with basic studio access and locked 4k features', () => {
    const entitlements = calculateEntitlements({
      userId: 'usr_test_123',
      email: 'creator@mecraft.dev',
      tier: 'free_member',
      fullName: 'Test Creator',
    });

    expect(entitlements.userId).toBe('usr_test_123');
    expect(entitlements.tier).toBe('free_member');
    expect(entitlements.storageLimitBytes).toBe(104857600); // 100 MB
    expect(entitlements.isOfflineValid).toBe(true);

    // All 18 studios are launchable
    for (const studioId of Object.keys(OFFICIAL_STUDIOS)) {
      expect(entitlements.studios[studioId]).toBeDefined();
      expect(entitlements.studios[studioId].unlocked).toBe(true);
      expect(entitlements.studios[studioId].accessLevel).toBe('basic');
    }

    // Pro features locked
    expect(hasFeatureAccess(entitlements, 'feature:4k_render')).toBe(false);
    expect(hasFeatureAccess(entitlements, 'feature:ai_ocr_unlimited')).toBe(false);
    expect(hasFeatureAccess(entitlements, 'feature:cloud_backup')).toBe(false);

    // Studio access allowed
    expect(hasStudioAccess(entitlements, 'mepdf')).toBe(true);
    expect(hasStudioAccess(entitlements, 'mephoto')).toBe(true);
  });

  it('unlocks 100% of studio features and 10GB storage for pro tiers', () => {
    const entitlements = calculateEntitlements({
      userId: 'usr_pro_999',
      email: 'pro@mecraft.dev',
      tier: 'pro_monthly',
    });

    expect(entitlements.tier).toBe('pro_monthly');
    expect(entitlements.storageLimitBytes).toBe(10737418240); // 10 GB
    expect(entitlements.studios['mepdf'].accessLevel).toBe('full');

    expect(hasFeatureAccess(entitlements, 'feature:4k_render')).toBe(true);
    expect(hasFeatureAccess(entitlements, 'feature:ai_ocr_unlimited')).toBe(true);
    expect(hasFeatureAccess(entitlements, 'feature:cloud_backup')).toBe(true);
  });

  it('validates 30-day offline grace period and detects expired cache', () => {
    const now = 1700000000000;
    const entitlements = calculateEntitlements({
      userId: 'usr_offline',
      email: 'offline@mecraft.dev',
      tier: 'lifetime',
      syncedAt: now,
      offlineGraceDays: 30,
    });

    // Valid within grace period (day 29)
    const day29 = now + 29 * 24 * 3600 * 1000;
    expect(isEntitlementsOfflineValid(entitlements, day29)).toBe(true);
    expect(hasStudioAccess(entitlements, 'mephoto', day29)).toBe(true);

    // Expired past grace period (day 31)
    const day31 = now + 31 * 24 * 3600 * 1000;
    expect(isEntitlementsOfflineValid(entitlements, day31)).toBe(false);
    expect(hasStudioAccess(entitlements, 'mephoto', day31)).toBe(false);
  });

  it('detects tampering when someone alters the tier or user claims', () => {
    const entitlements = calculateEntitlements({
      userId: 'usr_tamper',
      email: 'tamper@mecraft.dev',
      tier: 'free_member',
    });

    expect(isEntitlementsOfflineValid(entitlements)).toBe(true);

    // Tampered tier from free to lifetime
    const tampered = { ...entitlements, tier: 'lifetime' as any };
    expect(isEntitlementsOfflineValid(tampered)).toBe(false);
  });

  it('correctly formats storage quota strings', () => {
    const entitlements = calculateEntitlements({
      userId: 'usr_storage',
      email: 'storage@mecraft.dev',
      tier: 'free_member',
      storageUsedBytes: 25 * 1024 * 1024,
    });

    const quota = getStorageQuotaFormatted(entitlements);
    expect(quota.used).toBe('25.0 MB');
    expect(quota.limit).toBe('100 MB');
    expect(quota.percent).toBe(25);
  });
});
