const BLOCKED_TAGS = new Set([
  'script',
  'iframe',
  'frame',
  'frameset',
  'object',
  'embed',
  'applet',
  'link',
  'meta',
  'base',
  'form',
  'input',
  'button',
  'textarea',
  'select',
  'noscript',
  'svg',
  'math',
]);

const URL_ATTRS = new Set(['href', 'src', 'xlink:href', 'action', 'formaction', 'poster', 'data', 'background', 'srcset']);

function isSafeUrl(raw: string): boolean {
  const trimmed = raw.trim().replace(/[\u0000-\u0020]+/g, '');
  if (!trimmed || trimmed.startsWith('#') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) {
    return true;
  }
  const lower = trimmed.toLowerCase();
  return (
    lower.startsWith('http://') ||
    lower.startsWith('https://') ||
    lower.startsWith('mailto:') ||
    lower.startsWith('tel:') ||
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)
  );
}

function sanitizeStyleText(css: string): string {
  return css
    .replace(/@import[^;]*;?/gi, '')
    .replace(/expression\s*\([^)]*\)/gi, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/url\s*\([^)]*\)/gi, 'none')
    .replace(/behavior\s*:[^;}]*/gi, '')
    .replace(/-moz-binding\s*:[^;}]*/gi, '');
}

/**
 * Sanitizes untrusted HTML strings before passing to `dangerouslySetInnerHTML`.
 * Preserves CERA card layout/formatting (including safe <style> blocks) while
 * removing scripts, iframes, event handlers, and unsafe URL schemes.
 */
export function sanitizeHtml(dirty: string): string {
  if (!dirty || typeof dirty !== 'string') return '';

  // Server-side fallback: strip executable tags & inline handlers conservatively
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return dirty
      .replace(/<(script|iframe|object|embed|link|meta|base|form)[^>]*>[\s\S]*?<\/\1>/gi, '')
      .replace(/<(script|iframe|object|embed|link|meta|base|input)[^>]*\/?>/gi, '')
      .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/\b(href|src)\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi, '');
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(dirty, 'text/html');

  const walk = (node: Node) => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const el = child as Element;
        const tag = el.tagName.toLowerCase();

        if (BLOCKED_TAGS.has(tag)) {
          el.remove();
          continue;
        }

        if (tag === 'style') {
          el.textContent = sanitizeStyleText(el.textContent || '');
          continue;
        }

        for (const attr of Array.from(el.attributes)) {
          const name = attr.name.toLowerCase();
          if (name.startsWith('on') || name === 'srcdoc') {
            el.removeAttribute(attr.name);
            continue;
          }
          if (URL_ATTRS.has(name) && !isSafeUrl(attr.value)) {
            el.removeAttribute(attr.name);
            continue;
          }
          if (name === 'style') {
            el.setAttribute('style', sanitizeStyleText(attr.value));
          }
        }

        if (tag === 'a' && el.getAttribute('target') === '_blank') {
          el.setAttribute('rel', 'noopener noreferrer');
        }

        walk(el);
      }
    }
  };

  walk(doc.body);

  // DOMParser places leading <style> tags inside doc.head instead of doc.body.
  // Preserve sanitized <style> blocks so CERA card CSS renders properly.
  const headStyles = Array.from(doc.head.querySelectorAll('style'))
    .map((styleEl) => {
      const css = sanitizeStyleText(styleEl.textContent || '');
      return css.trim() ? `<style>${css}</style>` : '';
    })
    .filter(Boolean)
    .join('');

  return `${headStyles}${doc.body.innerHTML}`;
}
