import { describe, it, expect } from 'vitest';
import { exportHtmlToDocx, parseDocxToHtml, parseDocxPackage } from '../src/engines/DocxEngine.js';
import JSZip from 'jszip';
import fs from 'node:fs';
import path from 'node:path';
import { PAGE_FIELD_HTML } from '../src/engines/PageNumbering.js';

describe('meDoc Native OpenXML (.docx) Engine', () => {
  it('writes PAGE fields and a separate unnumbered cover footer with body numbering starting at one', async () => {
    const bytes = await exportHtmlToDocx('<p>ปก</p><div data-page-break="true"></div><p>เนื้อหา</p>', {
      pageNumbering: { start: 1, hideCover: true },
      footerHtml: `<p>ท้ายเนื้อหา ${PAGE_FIELD_HTML}</p>`,
      firstPage: { headerHtml: '', footerHtml: '<p>ท้ายหน้าปก</p>' },
    });
    const zip = await JSZip.loadAsync(bytes);
    const document = await zip.file('word/document.xml')!.async('text');
    expect(document).toContain('<w:pgNumType w:start="0"/>');
    expect(document).toContain('<w:titlePg/>');
    expect(document).toContain('footerReference w:type="first"');
    expect(await zip.file('word/footer1.xml')!.async('text')).toContain('w:instr=" PAGE "');
    const coverFooter = await zip.file('word/footer2.xml')!.async('text');
    expect(coverFooter).toContain('ท้ายหน้าปก');
    expect(coverFooter).not.toContain('w:fldSimple');
    const parsed = await parseDocxPackage(bytes);
    expect(parsed.pageNumbering).toEqual({ start: 1, hideCover: true });
    expect(parsed.footerHtml).toContain(PAGE_FIELD_HTML);
    expect(parsed.firstPage?.footerHtml).toContain('ท้ายหน้าปก');
  });

  it('imports a split Word PAGE instruction as one live field and retains neighboring footer text', async () => {
    const initial = await exportHtmlToDocx('<p>รายงาน</p>', {
      pageNumbering: { start: 9, hideCover: false },
      footerHtml: `<p>ก่อน ${PAGE_FIELD_HTML} หลัง</p>`,
    });
    const zip = await JSZip.loadAsync(initial);
    const footer = await zip.file('word/footer1.xml')!.async('text');
    zip.file('word/footer1.xml', footer.replace(/<w:fldSimple\b[^]*?<\/w:fldSimple>/, [
      '<w:r><w:fldChar w:fldCharType="begin"/></w:r>',
      '<w:r><w:instrText xml:space="preserve"> PA</w:instrText></w:r>',
      '<w:r><w:instrText>GE \\* MERGEFORMAT</w:instrText></w:r>',
      '<w:r><w:fldChar w:fldCharType="separate"/></w:r>',
      '<w:r><w:t>CACHED-VALUE</w:t></w:r>',
      '<w:r><w:fldChar w:fldCharType="end"/></w:r>',
    ].join('')));
    const parsed = await parseDocxPackage(await zip.generateAsync({ type: 'uint8array' }));
    expect(parsed.pageNumbering).toEqual({ start: 9, hideCover: false });
    expect(parsed.footerHtml).toContain(`ก่อน ${PAGE_FIELD_HTML} หลัง`);
    expect(parsed.footerHtml).not.toContain('CACHED-VALUE');

    const disabled = await parseDocxPackage(await exportHtmlToDocx(parsed.html, { ...parsed, pageNumbering: null }));
    expect(disabled.pageNumbering).toBeUndefined();
    expect(disabled.footerHtml).toContain('ก่อน');
    expect(disabled.footerHtml).toContain('หลัง');
  });
  it('exports HTML with Thai text, headings, and formatting to valid DOCX bytes', async () => {
    const html = `
      <h1>บันทึกข้อความราชการ</h1>
      <p>ส่วนราชการ: สำนักวิจัยและพัฒนาระบบ <strong>กลุ่มงานสถาปัตยกรรมดิจิทัล</strong></p>
      <p>เรื่อง: รายงานผลการทดสอบระบบ <em>meDoc Studio</em> ภาษาไทย</p>
      <p>ทดสอบสระและวรรณยุกต์: กำลังใจ ผู้ใช้งาน วรรณยุกต์ สารบรรณ ๑๒๓๔๕</p>
    `;

    const bytes = await exportHtmlToDocx(html, { title: 'Test Document' });
    expect(bytes).toBeDefined();
    expect(bytes.length).toBeGreaterThan(1000);

    // Verify DOCX / PK Zip header: [0x50, 0x4B, 0x03, 0x04]
    expect(bytes[0]).toBe(0x50);
    expect(bytes[1]).toBe(0x4b);
    expect(bytes[2]).toBe(0x03);
    expect(bytes[3]).toBe(0x04);
  });

  it('performs roundtrip parsing: HTML -> DOCX -> HTML with Thai Unicode integrity', async () => {
    const originalHtml = `
      <h1>บันทึกข้อความ</h1>
      <p>ข้อความทดสอบ <strong>ตัวหนา</strong> และ <em>ตัวเอียง</em></p>
      <p>ภาษาไทยทดสอบสระและวรรณยุกต์ กำลังใจ ผู้ใช้งาน</p>
    `;

    const bytes = await exportHtmlToDocx(originalHtml);
    const parsedHtml = await parseDocxToHtml(bytes);

    expect(parsedHtml).toContain('บันทึกข้อความ');
    expect(parsedHtml).toContain('กำลังใจ');
    expect(parsedHtml).toContain('ผู้ใช้งาน');
    expect(parsedHtml).toContain('วรรณยุกต์');
    expect(parsedHtml).toContain('<strong>ตัวหนา</strong>');
    expect(parsedHtml).toContain('<em>ตัวเอียง</em>');
  });

  it('successfully parses real pre-generated fixture DOCX files', async () => {
    const fixturesDir = path.resolve(__dirname, 'fixtures');
    const memoDocxPath = path.join(fixturesDir, 'memo-thai.docx');
    expect(fs.existsSync(memoDocxPath)).toBe(true);

    const buf = fs.readFileSync(memoDocxPath);
    const html = await parseDocxToHtml(buf);

    expect(html).toContain('บันทึกข้อความ');
    expect(html).toContain('สำนักวิจัยและพัฒนาระบบ');
    expect(html).toContain('TH Sarabun New');
  });

  it('handles tables and renders them into HTML table structure', async () => {
    const htmlWithTable = `
      <h2>ตารางสรุปงบประมาณ</h2>
      <table>
        <tr><th>ลำดับ</th><th>รายการ</th><th>จำนวนเงิน</th></tr>
        <tr><td>๑</td><td>ระบบ meDoc Studio</td><td>๑,๒๕๐,๐๐๐ บาท</td></tr>
      </table>
    `;

    const bytes = await exportHtmlToDocx(htmlWithTable);
    const parsedHtml = await parseDocxToHtml(bytes);

    expect(parsedHtml).toContain('ตารางสรุปงบประมาณ');
    expect(parsedHtml).toContain('ระบบ meDoc Studio');
    expect(parsedHtml).toContain('๑,๒๕๐,๐๐๐ บาท');
  });

  it('supports H1, H2, H3, Blockquotes, and Page Breaks in DOCX roundtrip', async () => {
    const richHtml = `
      <h1>หัวข้อระดับที่ ๑</h1>
      <h2>หัวข้อย่อยระดับที่ ๒</h2>
      <h3>หัวข้อย่อยระดับที่ ๓</h3>
      <blockquote>ข้อความอ้างอิงจากระเบียบสำนักนายกรัฐมนตรี</blockquote>
      <div class="medoc-page-break" data-page-break="true">[ตัวแบ่งหน้า]</div>
      <p>ข้อความในหน้าถัดไป</p>
    `;

    const bytes = await exportHtmlToDocx(richHtml);
    const parsed = await parseDocxToHtml(bytes);

    expect(parsed).toContain('<h1>');
    expect(parsed).toContain('<h2>');
    expect(parsed).toContain('<h3>');
    expect(parsed).toContain('<blockquote');
    expect(parsed).toContain('ข้อความอ้างอิงจากระเบียบสำนักนายกรัฐมนตรี');
    expect(parsed).toContain('medoc-page-break');
    expect(parsed).toContain('ข้อความในหน้าถัดไป');
  });

  it('applies and reads back page orientation and margins accurately', async () => {
    const landscapeHtml = '<p>ตารางแนวนอนและแผนภูมิแสดงผล</p>';
    const landscapeBytes = await exportHtmlToDocx(landscapeHtml, {
      orientation: 'landscape',
      margin: 'narrow',
    });

    const parsedPackage = await parseDocxPackage(landscapeBytes);
    expect(parsedPackage.orientation).toBe('landscape');
    expect(parsedPackage.margin).toBe('narrow');
    expect(parsedPackage.html).toContain('ตารางแนวนอนและแผนภูมิแสดงผล');
  });

  it('preserves mid-document table order without duplicating paragraphs or tables', async () => {
    const html = `
      <p>ก่อนตาราง</p>
      <table>
        <tr><th>หัวตาราง</th><th>ค่า</th></tr>
        <tr><td>รายการ A</td><td><strong>100</strong></td></tr>
      </table>
      <p>หลังตาราง</p>
    `;

    const bytes = await exportHtmlToDocx(html);
    const parsedHtml = await parseDocxToHtml(bytes);

    const beforeIdx = parsedHtml.indexOf('ก่อนตาราง');
    const tableIdx = parsedHtml.indexOf('<table');
    const afterIdx = parsedHtml.indexOf('หลังตาราง');

    expect(beforeIdx).toBeGreaterThanOrEqual(0);
    expect(tableIdx).toBeGreaterThan(beforeIdx);
    expect(afterIdx).toBeGreaterThan(tableIdx);

    expect(parsedHtml.match(/ก่อนตาราง/g)?.length).toBe(1);
    expect(parsedHtml.match(/<table\b/g)?.length).toBe(1);
    expect(parsedHtml.match(/หลังตาราง/g)?.length).toBe(1);
    expect(parsedHtml).toContain('<strong>100</strong>');
  });

  it('ignores falsy OOXML run property values (w:val="0", "false", "none")', async () => {
    const zip = new JSZip();
    zip.file(
      '[Content_Types].xml',
      '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/></Types>'
    );
    zip.file(
      'word/document.xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
      <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
        <w:body>
          <w:p>
            <w:r>
              <w:rPr><w:b w:val="0"/><w:i w:val="false"/><w:u w:val="none"/><w:strike w:val="0"/></w:rPr>
              <w:t xml:space="preserve">ข้อความปกติเท่านั้น</w:t>
            </w:r>
          </w:p>
          <w:sectPr><w:pgSz w:w="11906" w:h="16838"/></w:sectPr>
        </w:body>
      </w:document>`
    );

    const bytes = await zip.generateAsync({ type: 'uint8array' });
    const parsedHtml = await parseDocxToHtml(bytes);

    expect(parsedHtml).toContain('ข้อความปกติเท่านั้น');
    expect(parsedHtml).not.toContain('<strong>');
    expect(parsedHtml).not.toContain('<em>');
    expect(parsedHtml).not.toContain('<u>');
    expect(parsedHtml).not.toContain('<del>');
  });

  it('decodes XML entities and safely escapes XSS payloads inside <w:t>', async () => {
    const zip = new JSZip();
    zip.file(
      'word/document.xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
      <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
        <w:body>
          <w:p>
            <w:r>
              <w:t xml:space="preserve">A &amp; B &lt;script&gt;alert(1)&lt;/script&gt;</w:t>
            </w:r>
          </w:p>
        </w:body>
      </w:document>`
    );

    const bytes = await zip.generateAsync({ type: 'uint8array' });
    const parsedHtml = await parseDocxToHtml(bytes);

    expect(parsedHtml).toContain('A &amp; B');
    expect(parsedHtml).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(parsedHtml).not.toContain('<script>');
  });

  it('preserves nested inline formatting (<strong><em><u>ข้อความ</u></em></strong>) on roundtrip', async () => {
    const html = '<p><strong><em><u>ข้อความ</u></em></strong></p>';
    const bytes = await exportHtmlToDocx(html);
    const parsedHtml = await parseDocxToHtml(bytes);

    expect(parsedHtml).toContain('<strong><em><u>ข้อความ</u></em></strong>');
  });

  it('supports native <ul> and <ol> roundtrip via word/numbering.xml', async () => {
    const html = `
      <ul>
        <li>รายการย่อยหนึ่ง</li>
        <li>รายการย่อยสอง</li>
      </ul>
      <ol>
        <li>ลำดับที่หนึ่ง</li>
        <li>ลำดับที่สอง</li>
      </ol>
    `;

    const bytes = await exportHtmlToDocx(html);
    const zip = await JSZip.loadAsync(bytes);
    expect(zip.file('word/numbering.xml')).not.toBeNull();
    const docRels = await zip.file('word/_rels/document.xml.rels')!.async('text');
    expect(docRels).toContain('numbering.xml');

    const parsedHtml = await parseDocxToHtml(bytes);
    expect(parsedHtml).toContain('<ul>');
    expect(parsedHtml).toContain('<li>รายการย่อยหนึ่ง</li>');
    expect(parsedHtml).toContain('<li>รายการย่อยสอง</li>');
    expect(parsedHtml).toContain('<ol>');
    expect(parsedHtml).toContain('<li>ลำดับที่หนึ่ง</li>');
    expect(parsedHtml).toContain('<li>ลำดับที่สอง</li>');
  });

  it('supports embedded Base64 PNG <img> roundtrip via word/media/image1.png', async () => {
    const tinyPngBase64 =
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const html = `<p>รูปภาพทดสอบ:</p><p><img src="data:image/png;base64,${tinyPngBase64}" alt="pixel"/></p>`;

    const bytes = await exportHtmlToDocx(html);
    const zip = await JSZip.loadAsync(bytes);
    expect(zip.file('word/media/image1.png')).not.toBeNull();

    const contentTypes = await zip.file('[Content_Types].xml')!.async('text');
    expect(contentTypes).toContain('Extension="png"');

    const parsedHtml = await parseDocxToHtml(bytes);
    expect(parsedHtml).toContain('data:image/png;base64,');
    expect(parsedHtml).toContain(tinyPngBase64);
  });

  it('roundtrips headerHtml, footerHtml, core title, and strips zero-width spaces from document.xml', async () => {
    const html = '<p>ทดสอบ\u200Bการตัดคำ\u200Bภาษาไทย\u00ADและเอกสาร</p>';
    const bytes = await exportHtmlToDocx(html, {
      title: 'รายงานประจำปี ๒๕๖๙',
      creator: 'meDocs QA',
      headerHtml: '<p>ส่วนหัวเอกสารราชการ</p>',
      footerHtml: '<p>หน้า ๑ จาก ๑</p>',
    });

    const zip = await JSZip.loadAsync(bytes);
    const docXml = await zip.file('word/document.xml')!.async('text');
    expect(docXml).not.toContain('\u200B');
    expect(docXml).not.toContain('\u00AD');
    expect(zip.file('word/header1.xml')).not.toBeNull();
    expect(zip.file('word/footer1.xml')).not.toBeNull();
    expect(zip.file('docProps/core.xml')).not.toBeNull();

    const parsed = await parseDocxPackage(bytes);
    expect(parsed.title).toBe('รายงานประจำปี ๒๕๖๙');
    expect(parsed.headerHtml).toContain('ส่วนหัวเอกสารราชการ');
    expect(parsed.footerHtml).toContain('หน้า ๑ จาก ๑');
    expect(parsed.html).toContain('ทดสอบการตัดคำภาษาไทยและเอกสาร');
  });
});
