import { describe, it, expect } from 'vitest';
import {
  sanitizeDocumentHtml,
  toggleThaiNumeralsInHtml,
  decodeXmlEntities,
  escapeHtmlAttr,
} from '../src/engines/HtmlSanitizer.js';

describe('meDocs Studio — HtmlSanitizer', () => {
  describe('sanitizeDocumentHtml', () => {
    it('strips dangerous executable and embedding tags with their content', () => {
      const dirty =
        '<p>Safe</p>' +
        '<script>alert("xss")</script>' +
        '<style>body { background: red; }</style>' +
        '<iframe src="https://evil.com">fallback</iframe>' +
        '<object data="evil.swf"></object>' +
        '<embed src="evil.swf">' +
        '<svg onload="alert(1)"><circle cx="10" cy="10" r="5"></circle></svg>' +
        '<form action="/steal"><input type="text"></form>' +
        '<math><mtext>x</mtext></math>' +
        '<p>After</p>';

      const clean = sanitizeDocumentHtml(dirty);
      expect(clean).toBe('<p>Safe</p><p>After</p>');
    });

    it('handles nested and unclosed dangerous tags safely', () => {
      expect(sanitizeDocumentHtml('<svg><svg></svg><script>bad()</script></svg><p>ok</p>')).toBe('<p>ok</p>');
      expect(sanitizeDocumentHtml('<p>ok</p><script>alert(1)')).toBe('<p>ok</p>');
    });

    it('strips all on* event handler attributes regardless of quoting or casing', () => {
      const dirty =
        '<p onclick="alert(1)" ONMOUSEOVER=\'evil()\' onload=steal()>' +
        '<img src="https://example.com/a.png" onerror="alert(2)" alt="pic">' +
        '</p>';
      const clean = sanitizeDocumentHtml(dirty);
      expect(clean).not.toContain('onclick');
      expect(clean).not.toContain('ONMOUSEOVER');
      expect(clean).not.toContain('onload');
      expect(clean).not.toContain('onerror');
      expect(clean).toBe('<p><img src="https://example.com/a.png" alt="pic"></p>');
    });

    it('blocks javascript:, vbscript:, and entity/whitespace-obfuscated URLs in href and src', () => {
      const dirty =
        '<a href="javascript:alert(1)">js</a>' +
        '<a href="java&#x09;script:alert(2)">tab</a>' +
        '<a href="javascript&colon;alert(3)">colon</a>' +
        '<a href="vbscript:msgbox(1)">vbs</a>' +
        '<a href="data:text/html,<script>alert(1)</script>">data-html</a>' +
        '<img src="javascript:alert(4)" alt="bad-img">';

      const clean = sanitizeDocumentHtml(dirty);
      expect(clean).not.toContain('javascript:');
      expect(clean).not.toContain('vbscript:');
      expect(clean).not.toContain('data:text/html');
      expect(clean).toContain('<a>js</a>');
      expect(clean).toContain('<img alt="bad-img">');
    });

    it('allows safe href schemes (https, http, mailto, #, relative) and safe img src (https, http, data:image base64)', () => {
      const html =
        '<a href="https://example.com/doc?a=1&amp;b=2" target="_blank" rel="noopener">HTTPS</a>' +
        '<a href="http://example.org">HTTP</a>' +
        '<a href="mailto:user@example.com">Mail</a>' +
        '<a href="#section-1">Anchor</a>' +
        '<a href="/docs/guide.html">Rel</a>' +
        '<img src="https://example.com/logo.png" alt="Logo" width="120" height="60">' +
        '<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==" alt="Inline">' +
        '<img src="data:image/svg+xml;base64,PHN2Zz4=" alt="BlockedSvgData">';

      const clean = sanitizeDocumentHtml(html);
      expect(clean).toContain('href="https://example.com/doc?a=1&amp;b=2"');
      expect(clean).toContain('href="http://example.org"');
      expect(clean).toContain('href="mailto:user@example.com"');
      expect(clean).toContain('href="#section-1"');
      expect(clean).toContain('href="/docs/guide.html"');
      expect(clean).toContain('src="https://example.com/logo.png"');
      expect(clean).toContain('src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUg=="');
      expect(clean).not.toContain('data:image/svg+xml');
    });

    it('filters style attribute to allowlisted CSS properties and blocks dangerous CSS values', () => {
      const html =
        '<p style="text-align: justify; text-justify: inter-cluster; color: #1e293b; ' +
        'background: url(javascript:alert(1)); position: fixed; z-index: 9999; ' +
        'width: expression(alert(1)); font-family: \'TH Sarabun New\', sans-serif;">' +
        'สารบรรณ</p>';

      const clean = sanitizeDocumentHtml(html);
      expect(clean).toContain('text-align: justify');
      expect(clean).toContain('text-justify: inter-cluster');
      expect(clean).toContain('color: #1e293b');
      expect(clean).toContain('font-family: &#39;TH Sarabun New&#39;, sans-serif');
      expect(clean).not.toContain('position');
      expect(clean).not.toContain('z-index');
      expect(clean).not.toContain('expression');
      expect(clean).not.toContain('url(');
    });

    it('preserves safe document structure tags and attributes including KaTeX/page-break metadata', () => {
      const html =
        '<div class="medoc-page-break" data-page-break="true" style="page-break-after: always"></div>' +
        '<div class="medoc-math-display" data-latex="\\frac{1}{2}" data-math="true" contenteditable="false">' +
        '<span class="katex"><span class="katex-html">1/2</span></span></div>' +
        '<table><thead><tr><th colspan="2" align="center">Header</th></tr></thead>' +
        '<tbody><tr><td rowspan="1">Cell</td><td><strong>Bold</strong> <em>Italic</em></td></tr></tbody></table>';

      const clean = sanitizeDocumentHtml(html);
      expect(clean).toContain('class="medoc-page-break"');
      expect(clean).toContain('data-page-break="true"');
      expect(clean).toContain('data-latex="\\frac{1}{2}"');
      expect(clean).toContain('data-math="true"');
      expect(clean).toContain('contenteditable="false"');
      expect(clean).toContain('colspan="2"');
      expect(clean).toContain('rowspan="1"');
      expect(clean).toContain('<strong>Bold</strong>');
      expect(clean).toContain('<em>Italic</em>');
    });

    it('unwraps unlisted harmless tags while stripping comments', () => {
      const html = '<!-- secret --><font color="red">Hello</font><custom-el> World</custom-el>';
      expect(sanitizeDocumentHtml(html)).toBe('Hello World');
    });
  });

  describe('toggleThaiNumeralsInHtml', () => {
    it('converts plain text numerals without corrupting HTML tags, CSS styles, or entities', () => {
      const input = '<h1 style="border: 1px solid #123456; line-height: 1.7">บทที่ 1&#8203; หน้า 25</h1>';
      const thai = toggleThaiNumeralsInHtml(input);
      expect(thai).toBe('<h1 style="border: 1px solid #123456; line-height: 1.7">บทที่ ๑&#8203; หน้า ๒๕</h1>');

      const backToArabic = toggleThaiNumeralsInHtml(thai);
      expect(backToArabic).toBe(input);
    });

    it('uses document-wide dominant numeral direction across multiple HTML segments', () => {
      const mixed = '<p>ข้อ ๑</p><p>หน้า 2 และ 3</p>';
      const converted = toggleThaiNumeralsInHtml(mixed);
      expect(converted).toBe('<p>ข้อ ๑</p><p>หน้า ๒ และ ๓</p>');
    });

    it('returns empty string for empty input and leaves text without digits unchanged', () => {
      expect(toggleThaiNumeralsInHtml('')).toBe('');
      expect(toggleThaiNumeralsInHtml('<p>สวัสดี</p>')).toBe('<p>สวัสดี</p>');
    });
  });

  describe('decodeXmlEntities', () => {
    it('decodes named, decimal, and hexadecimal XML/HTML entities in a single pass', () => {
      expect(decodeXmlEntities('&amp; &lt; &gt; &quot; &apos;')).toBe('& < > " \'');
      expect(decodeXmlEntities('&#8203;&#x0E01;&#65;')).toBe('\u200BกA');
      expect(decodeXmlEntities('&amp;lt;')).toBe('&lt;');
      expect(decodeXmlEntities('')).toBe('');
    });
  });

  describe('escapeHtmlAttr', () => {
    it('escapes &, <, >, ", and single quotes for attribute contexts', () => {
      expect(escapeHtmlAttr(`a & b < c > "d" 'e'`)).toBe('a &amp; b &lt; c &gt; &quot;d&quot; &#39;e&#39;');
      expect(escapeHtmlAttr('')).toBe('');
    });
  });
});
