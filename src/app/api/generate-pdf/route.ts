import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/server-auth';
import { renderHtmlToPdf, sanitizeFileName } from '@/lib/pdf-generator';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req, ['student', 'alumni', 'faculty', 'admin']);
    if (!auth.ok) {
      return auth.response;
    }

    const { html, fileName } = await req.json();
    if (!html || typeof html !== 'string' || !fileName) {
      return NextResponse.json(
        { error: 'Missing HTML or File Name' },
        { status: 400 }
      );
    }

    if (html.length > 500_000) {
      return NextResponse.json(
        { error: 'HTML payload too large' },
        { status: 413 }
      );
    }

    const safeName = sanitizeFileName(fileName, 'resume.pdf');
    const pdfBuffer = await renderHtmlToPdf(html);

    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${safeName}"`,
      },
    });
  } catch (err: any) {
    console.error('PDF Generation Error:', err);
    return NextResponse.json(
      { error: 'PDF generation failed', details: err?.message || 'Unknown error' },
      { status: 500 }
    );
  }
}
