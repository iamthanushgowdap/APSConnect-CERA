import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/server-auth';
import {
  escapeHtml,
  renderHtmlToPdf,
  sanitizeFileName,
  sanitizeUrl,
} from '@/lib/pdf-generator';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request, ['student', 'alumni', 'admin']);
    if (!auth.ok) {
      return auth.response;
    }

    const { user, role, supabaseAdmin } = auth;
    const body = await request.json().catch(() => ({}));
    const requestedUserId = body?.userId || user.id;

    // Only allow users to generate their own resume (admins can generate any)
    if (role !== 'admin' && requestedUserId !== user.id) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: You can only generate your own resume.' },
        { status: 403 }
      );
    }

    const { data: profileData, error: profileError } = await supabaseAdmin
      .from('user_profiles')
      .select('*')
      .eq('id', requestedUserId)
      .single();

    if (profileError || !profileData) {
      return NextResponse.json(
        {
          success: false,
          error: 'Could not fetch your profile data. Please complete your profile first.',
        },
        { status: 404 }
      );
    }

    const resumeHTML = generateResumeHTML(profileData);
    const pdfBuffer = await renderHtmlToPdf(resumeHTML);
    const safeFileName = sanitizeFileName(
      `${profileData.full_name || 'Resume'}_CV.pdf`,
      'Resume_CV.pdf'
    );

    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${safeFileName}"`,
      },
    });
  } catch (error: any) {
    console.error('Resume generation error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'An error occurred while generating your resume. Please try again.',
      },
      { status: 500 }
    );
  }
}

function generateResumeHTML(profile: any): string {
  const formatDescription = (text: string) => {
    if (!text) return '';
    const items = String(text)
      .split(/[\n\r]|•/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
    if (items.length === 0) return '';
    return `<ul style="padding-left: 20px; margin-top: 4px;">${items
      .map((item) => `<li style="margin-bottom: 2px; font-size: 10pt;">${escapeHtml(item)}</li>`)
      .join('')}</ul>`;
  };

  const isAlumni = profile.role === 'alumni';

  const contactParts = [profile.email, profile.phone, profile.address]
    .filter(Boolean)
    .map((part) => escapeHtml(part));

  const links: string[] = [];
  const linkedin = sanitizeUrl(profile.linkedin_url);
  const github = sanitizeUrl(profile.github_url);
  const portfolio = sanitizeUrl(profile.portfolio_url);
  if (linkedin) links.push(`<a href="${escapeHtml(linkedin)}">LinkedIn</a>`);
  if (github) links.push(`<a href="${escapeHtml(github)}">GitHub</a>`);
  if (portfolio) links.push(`<a href="${escapeHtml(portfolio)}">Portfolio</a>`);

  return `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(profile.full_name || 'Resume')} - CV</title>
  <style>
    body {
      max-width: 880px;
      margin: 0 auto;
      padding: 32px 60px;
      box-sizing: border-box;
      font-family: 'Times New Roman', serif;
      font-size: 11pt;
      line-height: 1.4;
      color: #000;
      background: #fff;
    }
    .header {
      text-align: center;
      margin-bottom: 24px;
      border-bottom: 2px solid #2c3e50;
      padding-bottom: 16px;
    }
    .header h1 {
      font-family: Arial, sans-serif;
      font-size: 20pt;
      font-weight: 600;
      margin: 0 0 8px 0;
      color: #2c3e50;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .contact-info { font-size: 10pt; margin: 8px 0; text-align: center; }
    .contact-info a { color: #2c3e50; text-decoration: none; }
    .section { margin-bottom: 20px; }
    .section h2 {
      font-family: Arial, sans-serif;
      font-size: 13pt;
      font-weight: 600;
      color: #2c3e50;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin: 16px 0 8px 0;
      border-bottom: 1px solid #34495e;
      padding-bottom: 2px;
    }
    .position-title, .degree, .project-title { font-weight: 700; font-size: 11pt; color: #000; }
    .organization, .institution { font-style: italic; color: #34495e; margin-bottom: 4px; font-weight: 600; }
    .date { font-size: 10pt; color: #666; float: right; font-weight: normal; }
    .clearfix::after { content: ''; display: table; clear: both; }
    .gpa { font-weight: 700; color: #000; }
    @media print {
      @page { size: A4 portrait; margin: 0; }
      body { padding: 20mm; margin: 0; }
      .header { page-break-after: avoid; }
      .section { page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>${escapeHtml(profile.full_name || 'Name Not Provided')}</h1>
    <div class="contact-info">
      ${contactParts.join(' | ')}
      ${links.length > 0 ? `<br>${links.join(' | ')}` : ''}
    </div>
  </div>

  ${
    profile.bio || profile.summary
      ? `<div class="section">
          <h2>Professional Summary</h2>
          <p style="font-size: 10pt; margin-top: 4px;">${escapeHtml(profile.bio || profile.summary)}</p>
        </div>`
      : ''
  }

  ${
    Array.isArray(profile.education) && profile.education.length > 0
      ? `<div class="section">
          <h2>Education</h2>
          ${profile.education
            .map(
              (edu: any) => `
            <div class="clearfix" style="margin-bottom: 12px;">
              <span class="degree">${escapeHtml(edu.degree || 'Degree Not Specified')}</span>
              <span class="date">${escapeHtml(edu.graduationYear || 'Year Not Specified')}</span>
            </div>
            <div class="institution">${escapeHtml(edu.institution || 'Institution Not Specified')}</div>
            <div><span class="gpa">CGPA: ${escapeHtml(edu.score || 'N/A')}</span></div>`
            )
            .join('')}
        </div>`
      : ''
  }

  ${
    Array.isArray(profile.experience) && profile.experience.length > 0
      ? `<div class="section">
          <h2>Experience</h2>
          ${profile.experience
            .map(
              (exp: any) => `
            <div style="margin-bottom: 12px;">
              <div class="clearfix">
                <span class="position-title">${escapeHtml(exp.title || 'Position Not Specified')}</span>
                <span class="date">${escapeHtml(exp.duration || 'Duration Not Specified')}</span>
              </div>
              <div class="organization">${escapeHtml(exp.company || 'Company Not Specified')}</div>
              ${exp.description ? `<div style="margin-left: 16px; margin-top: 4px;">${formatDescription(exp.description)}</div>` : ''}
            </div>`
            )
            .join('')}
        </div>`
      : ''
  }

  ${
    Array.isArray(profile.projects) && profile.projects.length > 0
      ? `<div class="section">
          <h2>Projects</h2>
          ${profile.projects
            .map(
              (proj: any) => `
            <div style="margin-bottom: 12px;">
              <div class="clearfix">
                <span class="project-title">${escapeHtml(proj.title || 'Project Title')}</span>
              </div>
              ${proj.description ? `<div style="margin-left: 16px; margin-top: 4px;">${formatDescription(proj.description)}</div>` : ''}
            </div>`
            )
            .join('')}
        </div>`
      : ''
  }

  ${
    profile.skills && (Array.isArray(profile.skills) ? profile.skills.length > 0 : String(profile.skills).length > 0)
      ? `<div class="section">
          <h2>Technical Skills</h2>
          <p style="font-size: 10pt; margin-top: 4px;"><strong>Skills:</strong> ${escapeHtml(Array.isArray(profile.skills) ? profile.skills.join(', ') : profile.skills)}</p>
        </div>`
      : ''
  }

  ${
    Array.isArray(profile.certifications) && profile.certifications.length > 0
      ? `<div class="section">
          <h2>Certifications</h2>
          <ul style="font-size: 10pt; padding-left: 20px;">
            ${profile.certifications
              .map(
                (cert: any) => `
              <li style="margin-bottom: 2px;">
                <strong>${escapeHtml(cert.name || 'Certification Name')}</strong>${cert.issuingBody ? `, ${escapeHtml(cert.issuingBody)}` : ''}${cert.year ? ` (${escapeHtml(cert.year)})` : ''}
              </li>`
              )
              .join('')}
          </ul>
        </div>`
      : ''
  }

  ${
    Array.isArray(profile.achievements) && profile.achievements.length > 0
      ? `<div class="section">
          <h2>Achievements &amp; Honors</h2>
          <ul style="font-size: 10pt; padding-left: 20px;">
            ${profile.achievements
              .map(
                (achievement: any) =>
                  `<li style="margin-bottom: 2px;">${escapeHtml(achievement?.description ?? achievement)}</li>`
              )
              .join('')}
          </ul>
        </div>`
      : ''
  }

  ${
    isAlumni
      ? `<div class="section">
          <h2>Professional Information</h2>
          ${profile.placement_company ? `<p style="font-size: 10pt;"><strong>Company:</strong> ${escapeHtml(profile.placement_company)}</p>` : ''}
          ${profile.placement_job_title ? `<p style="font-size: 10pt;"><strong>Position:</strong> ${escapeHtml(profile.placement_job_title)}</p>` : ''}
          ${profile.referral_info ? `<p style="font-size: 10pt;"><strong>Referral Info:</strong> ${escapeHtml(profile.referral_info)}</p>` : ''}
        </div>`
      : ''
  }
</body>
</html>`;
}
