/**
 * Static mapping between apps in meCraft monorepo and their public GitHub repositories / HUB shortcuts.
 * Pure data module - safe to import without executing any git commands.
 */
export const APP_REPO_MAP = [
  { appDir: 'apps/medocs', repo: 'methastrategy/meDocs', localHubFolder: 'meDocs', note: 'Renamed from medoc to meDocs (with medoc aliases)' },
  { appDir: 'apps/meide', repo: 'methastrategy/meIde', localHubFolder: 'meIde' },
  { appDir: 'apps/mepdf', repo: 'methastrategy/mePdf', localHubFolder: 'mePdf' },
  { appDir: 'apps/mephoto', repo: 'methastrategy/mePhoto', localHubFolder: 'mePhoto' },
  { appDir: 'apps/medrop', repo: 'methastrategy/meDrop', localHubFolder: 'meDrop' },
  { appDir: 'apps/mesheet', repo: 'methastrategy/meSheet', localHubFolder: 'meSheet' },
  { appDir: 'apps/medeck', repo: 'methastrategy/meDeck', localHubFolder: 'meDeck' },
  { appDir: 'apps/mevector', repo: 'methastrategy/meVector', localHubFolder: 'meVector' },
  { appDir: 'apps/me3d', repo: 'methastrategy/me3D', localHubFolder: 'me3D' },
  { appDir: 'apps/meaudio', repo: 'methastrategy/meAudio', localHubFolder: 'meAudio' },
  { appDir: 'apps/mefilm', repo: 'methastrategy/meFilm', localHubFolder: 'meFilm' },
  { appDir: 'apps/melight', repo: 'methastrategy/meLight', localHubFolder: 'meLight' },
  { appDir: 'apps/memotion', repo: 'methastrategy/meMotion', localHubFolder: 'meMotion' },
  { appDir: 'apps/medesign', repo: 'methastrategy/meDesign', localHubFolder: 'meDesign' },
];
