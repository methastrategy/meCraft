import { describe, it, expect } from 'vitest';
import {
  containsThai,
  segmentThaiWords,
  insertThaiWordBreaks,
  applyThaiWordBreaksToHtml,
  stripWordBreaks,
  ZERO_WIDTH_SPACE,
  SOFT_HYPHEN,
} from '../src/engines/ThaiWordBreaker.js';

describe('meDocs Studio — Thai Word Breaker Engine', () => {
  it('detects Thai characters correctly', () => {
    expect(containsThai('Hello World')).toBe(false);
    expect(containsThai('12345')).toBe(false);
    expect(containsThai('สวัสดีชาวโลก')).toBe(true);
    expect(containsThai('Mixed ภาษาไทย and English')).toBe(true);
  });

  it('segments Thai compound words accurately with Intl.Segmenter', () => {
    const text = 'สำนักวิจัยและพัฒนาระบบดิจิทัล';
    const words = segmentThaiWords(text);
    expect(words.length).toBeGreaterThan(1);
    expect(words).toContain('สำนัก');
    expect(words).toContain('วิจัย');
    expect(words).toContain('และ');
    expect(words).toContain('พัฒนา');
    expect(words).toContain('ระบบ');
    expect(words).toContain('ดิจิทัล');
  });

  it('inserts zero-width space (\u200B) between adjacent Thai words without breaking Latin spaces', () => {
    const text = 'ทดสอบระบบเอกสาร';
    const broken = insertThaiWordBreaks(text, ZERO_WIDTH_SPACE);
    expect(broken).toContain(ZERO_WIDTH_SPACE);

    // Stripping yields original
    expect(stripWordBreaks(broken)).toBe(text);

    // Preserves Latin spaces
    const mixed = 'รายงานผล meDocs Studio ภาษาไทย';
    const brokenMixed = insertThaiWordBreaks(mixed, ZERO_WIDTH_SPACE);
    expect(brokenMixed).toContain(' meDocs Studio ');
    expect(stripWordBreaks(brokenMixed)).toBe(mixed);
  });

  it('inserts soft hyphens when requested', () => {
    const text = 'สถาปัตยกรรมดิจิทัล';
    const broken = insertThaiWordBreaks(text, SOFT_HYPHEN);
    expect(broken).toContain(SOFT_HYPHEN);
    expect(stripWordBreaks(broken)).toBe(text);
  });

  it('applies word breaks to HTML without corrupting tags, styles, or entities', () => {
    const html = '<h1 style="color: #17456c;">บันทึกข้อความราชการ</h1><p>กลุ่มงาน<strong>สถาปัตยกรรมดิจิทัล</strong> &amp; นวัตกรรม</p>';
    const result = applyThaiWordBreaksToHtml(html);

    // Tags and attributes are pristine
    expect(result).toContain('<h1 style="color: #17456c;">');
    expect(result).toContain('<strong>');
    expect(result).toContain('</strong>');
    expect(result).toContain('&amp;');

    // Text inside is word-broken
    expect(result).toContain(ZERO_WIDTH_SPACE);

    // Stripping returns exact original html
    expect(stripWordBreaks(result)).toBe(html);
  });

  it('handles empty and null strings safely', () => {
    expect(segmentThaiWords('')).toEqual([]);
    expect(insertThaiWordBreaks('')).toBe('');
    expect(applyThaiWordBreaksToHtml('')).toBe('');
    expect(stripWordBreaks('')).toBe('');
  });
});
