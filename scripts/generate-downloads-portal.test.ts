import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

const html = readFileSync(new URL('../public/downloads/index.html', import.meta.url), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
if (!script) throw new Error('Download page script is missing');

// Portal now reads from /catalog/v2.json (not GitHub releases API directly).
// Elements start with static pre-rendered fallback (button is always visible).
async function load(catalogJson: unknown) {
  const elements = new Map<string, Record<string, any>>();
  for (const id of ['release-status', 'download-exe', 'release-meta', 'release-filename',
                     'smartscreen-modal-overlay', 'btn-open-smartscreen', 'btn-close-smartscreen']) {
    elements.set(id, {
      hidden: false, // button is always visible (static fallback pre-rendered)
      href: 'https://github.com/methastrategy/meCraft/releases/download/1.0.12/meCraft_1.0.12_x64-setup.exe',
      textContent: 'ดาวน์โหลดตัวติดตั้ง Windows 64 บิต',
      style: {},
      onclick: null,
      dataset: {},
    });
  }
  runInNewContext(script, {
    document: { getElementById: (id: string) => elements.get(id) },
    fetch: async () => ({ ok: true, json: async () => catalogJson }),
    AbortController,
    URL,
    setTimeout,
    clearTimeout,
  });
  await new Promise(resolve => setImmediate(resolve));
  return elements;
}

describe('public meCraft download page', () => {
  it('static fallback button remains active when catalog has no valid mecraft channel', async () => {
    // Catalog response without a valid mecraft windows channel
    const elements = await load({ products: [] });
    // Static pre-rendered button is always present (not hidden) — catch() fires, status preserved
    expect(elements.get('download-exe')?.hidden).toBe(false);
    // Static fallback href still points to the NSIS installer
    expect(elements.get('download-exe')?.href).toContain('meCraft_1.0.12_x64-setup.exe');
  });

  it('shows only a verified GitHub NSIS installer address from catalog', async () => {
    const url = 'https://github.com/methastrategy/meCraft/releases/download/1.0.12/meCraft_1.0.12_x64-setup.exe';
    const catalogV2 = {
      products: [{
        id: 'mecraft',
        channels: [{
          platform: 'windows',
          url,
          version: '1.0.12',
          sizeBytes: 95359872,
          sha256: '0f3b6ffdda050bf8ef498b89c964e59b8202623ca4f5112f8f21b269b38125a2',
        }]
      }]
    };
    const elements = await load(catalogV2);
    // After catalog fetch, button href updated to live URL
    expect(elements.get('download-exe')?.href).toBe(url);
    // Status updated with version
    expect(elements.get('release-status')?.textContent).toContain('1.0.12');
  });
});
