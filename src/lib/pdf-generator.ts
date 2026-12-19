import puppeteer from 'puppeteer';

/**
 * Escapes HTML special characters to prevent XSS / HTML injection.
 */
export function escapeHtml(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Allows only http(s) URLs to prevent javascript: or file:// injection.
 */
export function sanitizeUrl(raw: unknown): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Sanitizes a download filename for Content-Disposition headers.
 */
export function sanitizeFileName(raw: unknown, fallback = 'document.pdf'): string {
  if (!raw || typeof raw !== 'string') return fallback;
  const cleaned = raw.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/_{2,}/g, '_');
  if (!cleaned) return fallback;
  return cleaned.toLowerCase().endsWith('.pdf') ? cleaned : `${cleaned}.pdf`;
}

/**
 * Renders HTML into an A4 PDF buffer using headless Chromium (Puppeteer).
 * Blocks navigation/subrequests to local/private hosts as a basic SSRF guard.
 */
export async function renderHtmlToPdf(html: string): Promise<Buffer> {
  let browser = null;
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    });

    const page = await browser.newPage();
    await page.setJavaScriptEnabled(false);

    await page.setRequestInterception(true);
    page.on('request', (req) => {
      const url = req.url();
      if (url.startsWith('data:') || url.startsWith('about:')) {
        req.continue();
        return;
      }
      try {
        const parsed = new URL(url);
        const host = parsed.hostname.toLowerCase();
        if (
          (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') ||
          host === 'localhost' ||
          host === '127.0.0.1' ||
          host === '::1' ||
          host.startsWith('10.') ||
          host.startsWith('192.168.') ||
          host.startsWith('169.254.') ||
          /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
        ) {
          req.abort();
          return;
        }
        req.continue();
      } catch {
        req.abort();
      }
    });

    await page.setContent(html, { waitUntil: 'networkidle0', timeout: 20000 });

    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
    });

    return Buffer.from(pdf);
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
}
