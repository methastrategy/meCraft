import { describe, it, expect, beforeEach } from 'vitest';
import { VaultManager } from '../src/engines/VaultManager.js';

describe('meDoc Studio — VaultManager', () => {
  let vault: VaultManager;

  beforeEach(() => {
    vault = new VaultManager();
  });

  it('initializes with default starter documents', () => {
    const docs = vault.getDocuments();
    expect(docs.length).toBeGreaterThanOrEqual(2);
    expect(docs.some(d => d.name.includes('Welcome'))).toBe(true);
  });

  it('retrieves active document reliably', () => {
    const active = vault.getActiveDocument();
    expect(active).toBeDefined();
    expect(active.id).toBeDefined();
    expect(active.content.length).toBeGreaterThan(0);
  });

  it('creates new document and makes it active', () => {
    const newDoc = vault.createDocument('ResearchNotes', '# Research\n\nContent');
    expect(newDoc.name).toBe('ResearchNotes.md');
    expect(vault.getActiveDocument().id).toBe(newDoc.id);
  });

  it('updates document content and marks it dirty', () => {
    const doc = vault.getActiveDocument();
    vault.updateDocumentContent(doc.id, '# Updated Title');
    const updated = vault.getActiveDocument();
    expect(updated.content).toBe('# Updated Title');
    expect(updated.isDirty).toBe(true);

    vault.markSaved(doc.id);
    expect(vault.getActiveDocument().isDirty).toBe(false);
  });

  it('renames document with automatic .md extension enforcement', () => {
    const doc = vault.getActiveDocument();
    vault.renameDocument(doc.id, 'NewName');
    expect(vault.getActiveDocument().name).toBe('NewName.md');
  });

  it('selects document by id', () => {
    const docs = vault.getDocuments();
    const target = docs[1];
    const selected = vault.selectDocument(target.id);
    expect(selected?.id).toBe(target.id);
    expect(vault.getActiveDocument().id).toBe(target.id);
  });

  it('deletes document and gracefully switches to remaining document', () => {
    const initialCount = vault.getDocuments().length;
    const docToDelete = vault.createDocument('To Delete.md', 'temp');
    expect(vault.getDocuments().length).toBe(initialCount + 1);

    const deleted = vault.deleteDocument(docToDelete.id);
    expect(deleted).toBe(true);
    expect(vault.getDocuments().length).toBe(initialCount);
    expect(vault.getActiveDocument().id).not.toBe(docToDelete.id);
  });

  it('creates official Thai documents from templates', () => {
    const memoDoc = vault.createDocumentFromTemplate('memo');
    expect(memoDoc.name).toBe('บันทึกข้อความ.md');
    expect(memoDoc.content).toContain('บันทึกข้อความ');
    expect(memoDoc.content).toContain('ส่วนราชการ:');
    expect(memoDoc.content).toContain('[ชื่อผู้ลงนาม]');

    const letterDoc = vault.createDocumentFromTemplate('letter');
    expect(letterDoc.name).toBe('หนังสือภายนอก.md');
    expect(letterDoc.content).toContain('ครุฑ');
    expect(letterDoc.content).toContain('[ชื่อผู้ลงนาม]');

    const meetingDoc = vault.createDocumentFromTemplate('meeting');
    expect(meetingDoc.name).toBe('รายงานการประชุม.md');
    expect(meetingDoc.content).toContain('รายงานการประชุม');
    expect(meetingDoc.content).toContain('[ชื่อประธาน]');
  });

  it('creates an autosave recovery snapshot on document edit and restores from it', () => {
    const doc = vault.getActiveDocument();
    vault.updateDocumentContent(doc.id, '# Unsaved Work That Crashed');
    
    const snapshot = vault.getRecoverySnapshot(doc.id);
    expect(snapshot).not.toBeNull();
    expect(snapshot?.content).toBe('# Unsaved Work That Crashed');
    expect(snapshot?.reason).toBe('autosave');

    // Simulate crash where document reverted to old content
    doc.content = '# Reverted Content';
    expect(vault.getActiveDocument().content).toBe('# Reverted Content');

    const restored = vault.restoreFromRecovery(doc.id);
    expect(restored).toBe(true);
    expect(vault.getActiveDocument().content).toBe('# Unsaved Work That Crashed');
  });

  it('creates a safe backup before risky operations', () => {
    const doc = vault.getActiveDocument();
    const backup = vault.backupDocument(doc.id);
    expect(backup).not.toBeNull();
    expect(backup?.name).toContain('.bak.md');
    expect(backup?.content).toBe(doc.content);

    const docs = vault.getDocuments();
    expect(docs.some(d => d.id === backup?.id)).toBe(true);
  });

  it('clears recovery snapshot cleanly on manual save', () => {
    const doc = vault.getActiveDocument();
    vault.updateDocumentContent(doc.id, '# Content to save');
    expect(vault.getRecoverySnapshot(doc.id)).not.toBeNull();

    vault.markSaved(doc.id);
    expect(vault.getRecoverySnapshot(doc.id)).toBeNull();
  });

  it('backs up a DOCX layout and header/footer without sharing the original file destination', () => {
    const source = vault.createDocument('รายงาน.docx', '<p>เนื้อหา</p>');
    source.path = 'C:/Documents/report.docx';
    vault.updateDocumentHeaderFooter(source.id, '<p>ส่วนหัว</p>', '<p>ส่วนท้าย</p>');
    vault.updateDocumentLayout(source.id, { margin: 'wide', orientation: 'landscape' });

    const copy = vault.backupDocument(source.id);
    expect(copy).toMatchObject({
      name: 'รายงาน.bak.docx',
      format: 'docx',
      content: source.content,
      headerHtml: source.headerHtml,
      footerHtml: source.footerHtml,
      margin: 'wide',
      orientation: 'landscape',
    });
    expect(copy?.path).toBeUndefined();
    expect(copy?.id).not.toBe(source.id);
  });

  it('merges localStorage snapshots with in-memory snapshots in getAllRecoverySnapshots', () => {
    const doc = vault.getActiveDocument();
    vault.updateDocumentContent(doc.id, '# Doc Content');
    
    // Simulate another snapshot existing in localStorage from previous session
    const mockStorage: Record<string, string> = {};
    mockStorage['medoc_recovery_journal_v1'] = JSON.stringify({
      'doc-external': {
        id: 'rec-external',
        docId: 'doc-external',
        name: 'External.md',
        content: '# External Doc',
        timestamp: Date.now() - 5000,
        reason: 'autosave',
      },
    });

    const origWindow = globalThis.window;
    (globalThis as any).window = {
      localStorage: {
        getItem: (k: string) => mockStorage[k] || null,
        setItem: (k: string, v: string) => { mockStorage[k] = v; },
        removeItem: (k: string) => { delete mockStorage[k]; },
        clear: () => {},
        key: () => null,
        length: 0,
      } as Storage,
    };

    try {
      const all = vault.getAllRecoverySnapshots();
      expect(all.length).toBeGreaterThanOrEqual(2);
      expect(all.some(s => s.docId === 'doc-external')).toBe(true);
      expect(all.some(s => s.docId === doc.id)).toBe(true);
    } finally {
      globalThis.window = origWindow;
    }
  });

  it('restores recovery snapshot even when the original document was deleted', () => {
    const tempDoc = vault.createDocument('Ephemeral.md', '# Ephemeral data');
    vault.updateDocumentContent(tempDoc.id, '# Modified ephemeral');
    expect(vault.getRecoverySnapshot(tempDoc.id)).not.toBeNull();

    // Re-add snapshot to memory journal before delete simulating recovery point
    const snapshot = vault.getRecoverySnapshot(tempDoc.id)!;

    // Delete the document
    vault.deleteDocument(tempDoc.id);
    expect(vault.getDocuments().some(d => d.id === tempDoc.id)).toBe(false);

    // Save snapshot manually to recovery journal
    vault.saveRecoverySnapshot(tempDoc.id, snapshot.content, 'pre-import');

    const restored = vault.restoreFromRecovery(tempDoc.id);
    expect(restored).toBe(true);
    expect(vault.getDocuments().some(d => d.id === tempDoc.id)).toBe(true);
    expect(vault.getActiveDocument().content).toBe('# Modified ephemeral');
  });

  it('recovers documents from stage key if main docs storage is corrupted or missing', () => {
    const stagedDocs = [
      { id: 'staged-1', name: 'Staged Doc.md', content: '# Staged content', lastModified: 12345, isDirty: false },
    ];
    const mockStore: Record<string, string> = {
      'medoc_vault_documents__stage': JSON.stringify(stagedDocs),
    };

    const origWindow = globalThis.window;
    (globalThis as any).window = {
      localStorage: {
        getItem: (k: string) => mockStore[k] || null,
        setItem: (k: string, v: string) => { mockStore[k] = v; },
        removeItem: (k: string) => { delete mockStore[k]; },
        clear: () => {},
        key: () => null,
        length: 0,
      } as Storage,
    };

    try {
      const recoveredVault = new VaultManager();
      const docs = recoveredVault.getDocuments();
      expect(docs.some(d => d.id === 'staged-1')).toBe(true);
      expect(recoveredVault.getActiveDocument().content).toBe('# Staged content');
    } finally {
      globalThis.window = origWindow;
    }
  });

  it('returns recent documents ordered by lastModified descending', () => {
    const recents = vault.getRecentDocuments(5);
    expect(recents.length).toBeGreaterThan(0);
    for (let i = 0; i < recents.length - 1; i++) {
      expect(recents[i].lastModified).toBeGreaterThanOrEqual(recents[i + 1].lastModified);
    }
  });

  it('preserves .docx and .md extensions in createDocument without double-extension bug', () => {
    const docxDoc = vault.createDocument('Report.docx', '<p>DOCX</p>');
    expect(docxDoc.name).toBe('Report.docx');
    expect(docxDoc.format).toBe('docx');

    const upperDocx = vault.createDocument('Untitled.DOCX', '<p>Upper</p>');
    expect(upperDocx.name).toBe('Untitled.DOCX');
    expect(upperDocx.format).toBe('docx');

    const mdDoc = vault.createDocument('Notes.md', '# Notes');
    expect(mdDoc.name).toBe('Notes.md');
    expect(mdDoc.format).toBe('markdown');
  });

  it('updates document layout and header/footer metadata cleanly', () => {
    const doc = vault.createDocument('Official.docx', '<p>Body</p>');
    vault.updateDocumentLayout(doc.id, { margin: 'narrow', orientation: 'landscape' });
    expect(doc.margin).toBe('narrow');
    expect(doc.orientation).toBe('landscape');

    vault.updateDocumentHeaderFooter(doc.id, '<p>Header</p>', '<p>Footer</p>');
    expect(doc.headerHtml).toBe('<p>Header</p>');
    expect(doc.footerHtml).toBe('<p>Footer</p>');
    expect(doc.isDirty).toBe(true);
  });

  it('debounces localStorage persistence on updateDocumentContent and flushes via flushPersist()', () => {
    const mockStore: Record<string, string> = {};
    const origWindow = globalThis.window;
    (globalThis as any).window = {
      localStorage: {
        getItem: (k: string) => mockStore[k] || null,
        setItem: (k: string, v: string) => { mockStore[k] = v; },
        removeItem: (k: string) => { delete mockStore[k]; },
        clear: () => {},
        key: () => null,
        length: 0,
      } as Storage,
    };

    try {
      const localVault = new VaultManager();
      const doc = localVault.createDocument('Debounced.docx', '<p>Initial</p>');
      const beforeUpdate = mockStore['medocs_vault_documents'];
      expect(beforeUpdate).toContain('Initial');

      localVault.updateDocumentContent(doc.id, '<p>Pending Debounced Edit</p>');
      // Before timer elapses or flushPersist, localStorage still has prior snapshot
      expect(mockStore['medocs_vault_documents']).not.toContain('Pending Debounced Edit');
      // In-memory recovery & content are immediately up to date
      expect(localVault.getActiveDocument().content).toBe('<p>Pending Debounced Edit</p>');
      expect(localVault.getRecoverySnapshot(doc.id)?.content).toBe('<p>Pending Debounced Edit</p>');

      localVault.flushPersist();
      expect(mockStore['medocs_vault_documents']).toContain('Pending Debounced Edit');
      expect(mockStore['medocs_recovery_journal_v1']).toContain('Pending Debounced Edit');
    } finally {
      globalThis.window = origWindow;
    }
  });

  it('sanitizes HTML-prefixed Markdown imports while preserving plain Markdown source', async () => {
    const xssFile = {
      name: 'untrusted.md',
      text: async () => '<img src="x" onerror="alert(1)"><script>steal()</script><p>Safe body</p>',
    } as unknown as File;
    const sanitizedDoc = await vault.importFile(xssFile);
    expect(sanitizedDoc.content).not.toContain('onerror');
    expect(sanitizedDoc.content).not.toContain('<script');
    expect(sanitizedDoc.content).toContain('<p>Safe body</p>');

    const plainMd = '# Heading\n\nNormal text with `1 < 2`';
    const mdFile = {
      name: 'plain.md',
      text: async () => plainMd,
    } as unknown as File;
    const plainDoc = await vault.importFile(mdFile);
    expect(plainDoc.content).toBe(plainMd);
  });

  it('keeps literal markup and the original extension when importing plain text', async () => {
    const content = '<ตัวอย่าง>\r\n  ข้อความที่เว้นวรรค';
    const doc = await vault.importFile(new File([content], 'sample.TXT', { type: 'text/plain' }));
    expect(doc).toMatchObject({ name: 'sample.TXT', format: 'text', content });
    vault.renameDocument(doc.id, 'renamed');
    expect(doc.name).toBe('renamed.txt');
  });

  it('keeps the long Markdown extension when opening a local document', async () => {
    const content = '# เอกสาร\n\n**ข้อความเดิม**';
    const doc = await vault.importFile(new File([content], 'sample.markdown', { type: 'text/markdown' }));
    expect(doc).toMatchObject({ name: 'sample.markdown', format: 'markdown', content });
  });
});
