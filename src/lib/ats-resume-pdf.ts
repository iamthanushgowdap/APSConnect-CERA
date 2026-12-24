import {
  PDFDocument,
  PDFName,
  PDFPage,
  PDFString,
  PDFFont,
  StandardFonts,
  rgb,
} from 'pdf-lib';

export interface ResumeProfileInput {
  full_name?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  linkedin_url?: string | null;
  github_url?: string | null;
  portfolio_url?: string | null;
  bio?: string | null;
  summary?: string | null;
  role?: string | null;
  branch?: string | null;
  semester?: string | null;
  education?: Array<{
    degree?: string;
    institution?: string;
    graduationYear?: string | number;
    score?: string | number;
    scoreType?: string;
  }> | null;
  experience?: Array<{
    title?: string;
    company?: string;
    duration?: string;
    description?: string;
  }> | null;
  projects?: Array<{
    title?: string;
    description?: string;
    link?: string;
  }> | null;
  skills?: Array<string | { name?: string }> | string | null;
  certifications?: Array<{
    name?: string;
    issuingBody?: string;
    year?: string | number;
  }> | null;
  achievements?: Array<string | { description?: string }> | null;
  interests?: Array<string | { name?: string }> | string | null;
  placement_company?: string | null;
  placement_job_title?: string | null;
  referral_info?: string | null;
}

// A4 dimensions (points)
const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN_X = 42;
const MARGIN_TOP = 38;
const MARGIN_BOTTOM = 38;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;

// Original ATS-friendly pure black & grayscale palette
const COLOR_INK = rgb(0, 0, 0);              // #000000
const COLOR_BODY = rgb(0.1, 0.1, 0.1);       // #1a1a1a
const COLOR_MUTED = rgb(0.32, 0.32, 0.32);   // #525252
const COLOR_ACCENT = rgb(0, 0, 0);           // #000000
const COLOR_RULE = rgb(0.75, 0.75, 0.75);    // #bfbfbf

/**
 * Normalizes arbitrary Unicode text to WinAnsi-safe characters so pdf-lib's
 * standard fonts never throw encoding errors on emojis or smart punctuation.
 */
function safeText(raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  return String(raw)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u2022/g, '-')
    .replace(/\u00A0/g, ' ')
    .replace(/\t/g, '  ')
    // Strip remaining characters outside printable ASCII + Latin-1
    .replace(/[^\x20-\x7E\xA1-\xFF\r\n]/g, '')
    .trim();
}

function safeHttpUrl(raw: unknown): string | null {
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

function compactUrlLabel(url: string): string {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./i, '');
    const path = parsed.pathname.replace(/\/$/, '');
    return safeText(`${host}${path}`).slice(0, 44);
  } catch {
    return safeText(url).slice(0, 44);
  }
}

function splitBullets(raw?: string | null): string[] {
  if (!raw) return [];
  return String(raw)
    .split(/[\r\n]+|•/)
    .map((line) => safeText(line.replace(/^[-*]\s+/, '')))
    .filter(Boolean);
}

function wrapText(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const cleaned = safeText(text).replace(/\s+/g, ' ');
  if (!cleaned) return [];

  const words = cleaned.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      // Break extremely long single tokens (e.g., URLs)
      if (font.widthOfTextAtSize(word, fontSize) > maxWidth) {
        let chunk = '';
        for (const ch of word) {
          if (font.widthOfTextAtSize(chunk + ch, fontSize) <= maxWidth) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        current = chunk;
      } else {
        current = word;
      }
    }
  }

  if (current) lines.push(current);
  return lines;
}

function addLinkAnnotation(
  doc: PDFDocument,
  page: PDFPage,
  x: number,
  y: number,
  width: number,
  height: number,
  uri: string
) {
  const linkAnnot = doc.context.obj({
    Type: 'Annot',
    Subtype: 'Link',
    Rect: [x, y, x + width, y + height],
    Border: [0, 0, 0],
    A: {
      Type: 'Action',
      S: 'URI',
      URI: PDFString.of(uri),
    },
  });
  const annots = page.node.lookup(PDFName.of('Annots'));
  if (annots && typeof (annots as any).push === 'function') {
    (annots as any).push(doc.context.register(linkAnnot));
  } else {
    page.node.set(
      PDFName.of('Annots'),
      doc.context.obj([doc.context.register(linkAnnot)])
    );
  }
}

/**
 * Generates an original, clean, single-column ATS-friendly PDF resume using
 * pure-JS `pdf-lib` (works identically on Vercel Serverless & local Node.js
 * with zero headless browser dependency).
 */
export async function generateAtsResumePdf(
  profile: ResumeProfileInput
): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const fullName = safeText(profile.full_name) || 'Student Resume';

  doc.setTitle(`${fullName} - Resume`);
  doc.setAuthor(fullName);
  doc.setSubject('ATS-Friendly Resume');
  doc.setCreator('APSConnect Resume Builder');
  doc.setProducer('APSConnect');

  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontItalic = await doc.embedFont(StandardFonts.HelveticaOblique);

  let page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN_TOP;

  const ensureSpace = (neededHeight: number) => {
    if (y - neededHeight < MARGIN_BOTTOM) {
      page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      y = PAGE_HEIGHT - MARGIN_TOP;
    }
  };

  const drawWrapped = (
    text: string,
    opts: {
      x?: number;
      font?: PDFFont;
      size?: number;
      color?: ReturnType<typeof rgb>;
      lineHeight?: number;
      maxWidth?: number;
    } = {}
  ) => {
    const x = opts.x ?? MARGIN_X;
    const font = opts.font ?? fontRegular;
    const size = opts.size ?? 9.5;
    const color = opts.color ?? COLOR_BODY;
    const lineHeight = opts.lineHeight ?? size * 1.38;
    const maxWidth = opts.maxWidth ?? PAGE_WIDTH - MARGIN_X - x;

    const lines = wrapText(text, font, size, maxWidth);
    for (const line of lines) {
      ensureSpace(lineHeight);
      page.drawText(line, { x, y, size, font, color });
      y -= lineHeight;
    }
  };

  const drawBullet = (text: string, size = 9.2) => {
    const cleaned = safeText(text);
    if (!cleaned) return;
    const bulletX = MARGIN_X + 4;
    const textX = MARGIN_X + 14;
    const maxWidth = PAGE_WIDTH - MARGIN_X - textX;
    const lineHeight = size * 1.38;
    const lines = wrapText(cleaned, fontRegular, size, maxWidth);
    if (lines.length === 0) return;

    ensureSpace(lineHeight);
    page.drawText('-', {
      x: bulletX,
      y,
      size,
      font: fontBold,
      color: COLOR_ACCENT,
    });
    page.drawText(lines[0], {
      x: textX,
      y,
      size,
      font: fontRegular,
      color: COLOR_BODY,
    });
    y -= lineHeight;

    for (let i = 1; i < lines.length; i++) {
      ensureSpace(lineHeight);
      page.drawText(lines[i], {
        x: textX,
        y,
        size,
        font: fontRegular,
        color: COLOR_BODY,
      });
      y -= lineHeight;
    }
  };

  const drawSectionHeader = (title: string) => {
    ensureSpace(34);
    y -= 10;
    page.drawText(safeText(title).toUpperCase(), {
      x: MARGIN_X,
      y,
      size: 10,
      font: fontBold,
      color: COLOR_ACCENT,
    });
    y -= 5;
    page.drawLine({
      start: { x: MARGIN_X, y },
      end: { x: PAGE_WIDTH - MARGIN_X, y },
      thickness: 0.9,
      color: COLOR_RULE,
    });
    y -= 13;
  };

  const drawRowLeftRight = (
    left: string,
    right: string,
    leftSize = 10,
    rightSize = 8.8
  ) => {
    const safeLeft = safeText(left);
    const safeRight = safeText(right);
    const rightWidth = safeRight
      ? fontRegular.widthOfTextAtSize(safeRight, rightSize)
      : 0;
    const maxLeftWidth = CONTENT_WIDTH - (rightWidth ? rightWidth + 12 : 0);

    ensureSpace(16);
    const leftLines = wrapText(safeLeft, fontBold, leftSize, maxLeftWidth);
    if (leftLines.length > 0) {
      page.drawText(leftLines[0], {
        x: MARGIN_X,
        y,
        size: leftSize,
        font: fontBold,
        color: COLOR_INK,
      });
    }
    if (safeRight) {
      page.drawText(safeRight, {
        x: PAGE_WIDTH - MARGIN_X - rightWidth,
        y: y + 0.5,
        size: rightSize,
        font: fontRegular,
        color: COLOR_MUTED,
      });
    }
    y -= leftSize * 1.32;

    for (let i = 1; i < leftLines.length; i++) {
      ensureSpace(leftSize * 1.32);
      page.drawText(leftLines[i], {
        x: MARGIN_X,
        y,
        size: leftSize,
        font: fontBold,
        color: COLOR_INK,
      });
      y -= leftSize * 1.32;
    }
  };

  // ── HEADER (Clean Left-Aligned Modern Engineering Format) ──
  page.drawText(fullName, {
    x: MARGIN_X,
    y,
    size: 21,
    font: fontBold,
    color: COLOR_INK,
  });
  y -= 16;

  // Subtitle: Branch / Alumni role line (if available)
  const roleSubtitle =
    profile.role === 'alumni' && (profile.placement_job_title || profile.placement_company)
      ? [profile.placement_job_title, profile.placement_company]
          .map(safeText)
          .filter(Boolean)
          .join(' at ')
      : profile.branch
        ? safeText(profile.branch)
        : '';

  if (roleSubtitle) {
    page.drawText(roleSubtitle, {
      x: MARGIN_X,
      y,
      size: 9.8,
      font: fontRegular,
      color: COLOR_ACCENT,
    });
    y -= 14;
  } else {
    y -= 2;
  }

  // Contact items with clickable links
  const contactItems: Array<{ label: string; uri?: string }> = [];
  if (profile.address) contactItems.push({ label: safeText(profile.address) });
  if (profile.email) {
    const email = safeText(profile.email);
    contactItems.push({ label: email, uri: `mailto:${email}` });
  }
  if (profile.phone) contactItems.push({ label: safeText(profile.phone) });

  const linkedin = safeHttpUrl(profile.linkedin_url);
  const github = safeHttpUrl(profile.github_url);
  const portfolio = safeHttpUrl(profile.portfolio_url);
  if (linkedin) contactItems.push({ label: compactUrlLabel(linkedin), uri: linkedin });
  if (github) contactItems.push({ label: compactUrlLabel(github), uri: github });
  if (portfolio) contactItems.push({ label: compactUrlLabel(portfolio), uri: portfolio });

  if (contactItems.length > 0) {
    const cSize = 8.4;
    const sep = '  |  ';
    const sepW = fontRegular.widthOfTextAtSize(sep, cSize);
    let cx = MARGIN_X;

    contactItems.forEach((item, idx) => {
      const label = item.label;
      if (!label) return;
      const itemW = fontRegular.widthOfTextAtSize(label, cSize);
      const needsSep = cx > MARGIN_X;
      const projected = cx + (needsSep ? sepW : 0) + itemW;

      if (projected > PAGE_WIDTH - MARGIN_X && cx > MARGIN_X) {
        y -= 12;
        cx = MARGIN_X;
      } else if (needsSep && idx > 0) {
        page.drawText(sep, {
          x: cx,
          y,
          size: cSize,
          font: fontRegular,
          color: COLOR_RULE,
        });
        cx += sepW;
      }

      page.drawText(label, {
        x: cx,
        y,
        size: cSize,
        font: fontRegular,
        color: item.uri ? COLOR_ACCENT : COLOR_MUTED,
      });

      if (item.uri) {
        addLinkAnnotation(doc, page, cx, y - 2, itemW, cSize + 3, item.uri);
      }

      cx += itemW;
    });
    y -= 10;
  }

  // Strong top anchor bar under header
  page.drawLine({
    start: { x: MARGIN_X, y },
    end: { x: PAGE_WIDTH - MARGIN_X, y },
    thickness: 1.4,
    color: COLOR_ACCENT,
  });
  y -= 8;

  // ── 1. SUMMARY / CAREER OBJECTIVE ──
  const summaryText = safeText(profile.summary || profile.bio);
  if (summaryText) {
    drawSectionHeader('Summary');
    drawWrapped(summaryText, { size: 9.3, lineHeight: 13.2 });
    y -= 2;
  }

  // ── 2. TECHNICAL SKILLS ──
  const skillNames = Array.isArray(profile.skills)
    ? profile.skills
        .map((s) => safeText(typeof s === 'string' ? s : s?.name))
        .filter(Boolean)
    : typeof profile.skills === 'string'
      ? profile.skills
          .split(/[,;\n]+/)
          .map(safeText)
          .filter(Boolean)
      : [];

  if (skillNames.length > 0) {
    drawSectionHeader('Technical Skills');
    drawWrapped(skillNames.join('  •  ').replace(/•/g, '|'), {
      size: 9.2,
      lineHeight: 13.4,
      color: COLOR_BODY,
    });
    y -= 2;
  }

  // ── 3. EDUCATION ──
  if (Array.isArray(profile.education) && profile.education.length > 0) {
    drawSectionHeader('Education');
    for (const edu of profile.education) {
      drawRowLeftRight(
        edu.degree || 'Degree',
        edu.graduationYear ? String(edu.graduationYear) : ''
      );
      if (edu.institution) {
        drawWrapped(edu.institution, {
          font: fontItalic,
          size: 9.2,
          color: COLOR_MUTED,
          lineHeight: 12.2,
        });
      }
      if (edu.score !== undefined && edu.score !== null && String(edu.score).trim() !== '') {
        const scoreLabel = edu.scoreType === 'cgpa' ? 'CGPA' : 'Score';
        drawBullet(`${scoreLabel}: ${safeText(edu.score)}`, 9);
      }
      y -= 5;
    }
  }

  // ── 4. EXPERIENCE & INTERNSHIPS ──
  if (Array.isArray(profile.experience) && profile.experience.length > 0) {
    drawSectionHeader('Experience & Internships');
    for (const exp of profile.experience) {
      drawRowLeftRight(
        exp.title || 'Role',
        exp.duration ? String(exp.duration) : ''
      );
      if (exp.company) {
        drawWrapped(exp.company, {
          font: fontItalic,
          size: 9.2,
          color: COLOR_MUTED,
          lineHeight: 12.2,
        });
      }
      for (const bullet of splitBullets(exp.description)) {
        drawBullet(bullet, 9.1);
      }
      y -= 5;
    }
  }

  // ── 5. PROJECTS ──
  if (Array.isArray(profile.projects) && profile.projects.length > 0) {
    drawSectionHeader('Projects');
    for (const proj of profile.projects) {
      const link = safeHttpUrl(proj.link);
      const titleText = safeText(proj.title || 'Project');
      ensureSpace(16);
      page.drawText(titleText, {
        x: MARGIN_X,
        y,
        size: 10,
        font: fontBold,
        color: COLOR_INK,
      });
      if (link) {
        const linkLabel = compactUrlLabel(link);
        const linkW = fontRegular.widthOfTextAtSize(linkLabel, 8.2);
        const linkX = PAGE_WIDTH - MARGIN_X - linkW;
        page.drawText(linkLabel, {
          x: linkX,
          y: y + 0.5,
          size: 8.2,
          font: fontRegular,
          color: COLOR_ACCENT,
        });
        addLinkAnnotation(doc, page, linkX, y - 1.5, linkW, 11, link);
      }
      y -= 13;

      for (const bullet of splitBullets(proj.description)) {
        drawBullet(bullet, 9.1);
      }
      y -= 5;
    }
  }

  // ── 6. CERTIFICATIONS & TRAINING ──
  if (Array.isArray(profile.certifications) && profile.certifications.length > 0) {
    drawSectionHeader('Certifications & Training');
    for (const cert of profile.certifications) {
      const parts = [safeText(cert.name)];
      if (cert.issuingBody) parts.push(safeText(cert.issuingBody));
      const yearPart = cert.year ? ` (${safeText(cert.year)})` : '';
      drawBullet(`${parts.filter(Boolean).join(' - ')}${yearPart}`, 9.1);
    }
    y -= 3;
  }

  // ── 7. ACHIEVEMENTS & HONORS ──
  if (Array.isArray(profile.achievements) && profile.achievements.length > 0) {
    drawSectionHeader('Achievements & Honors');
    for (const ach of profile.achievements) {
      const text = safeText(typeof ach === 'string' ? ach : ach?.description);
      if (text) drawBullet(text, 9.1);
    }
    y -= 3;
  }

  // ── 8. HOBBIES & INTERESTS ──
  const interestNames = Array.isArray(profile.interests)
    ? profile.interests
        .map((item) => safeText(typeof item === 'string' ? item : item?.name))
        .filter(Boolean)
    : typeof profile.interests === 'string'
      ? profile.interests
          .split(/[,;\n]+/)
          .map(safeText)
          .filter(Boolean)
      : [];

  if (interestNames.length > 0) {
    drawSectionHeader('Hobbies & Interests');
    for (const hobby of interestNames) {
      drawBullet(hobby, 9.1);
    }
    y -= 3;
  }

  // ── 9. ALUMNI / PLACEMENT INFO ──
  if (
    profile.role === 'alumni' &&
    (profile.placement_company || profile.placement_job_title || profile.referral_info)
  ) {
    drawSectionHeader('Professional Details');
    if (profile.placement_company) {
      drawBullet(`Company: ${safeText(profile.placement_company)}`, 9.1);
    }
    if (profile.placement_job_title) {
      drawBullet(`Position: ${safeText(profile.placement_job_title)}`, 9.1);
    }
    if (profile.referral_info) {
      drawBullet(`Referral Info: ${safeText(profile.referral_info)}`, 9.1);
    }
  }

  const pdfBytes = await doc.save();
  return Buffer.from(pdfBytes);
}
