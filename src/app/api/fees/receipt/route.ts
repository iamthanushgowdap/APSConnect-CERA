import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { requireAuth } from "@/lib/server-auth";

/** Strip characters outside printable WinAnsi/ASCII so pdf-lib Helvetica never throws. */
function safePdfText(input: unknown, fallback = ""): string {
  const raw = String(input ?? fallback);
  const cleaned = raw
    .replace(/₹/g, "Rs. ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "")
    .trim();
  return cleaned || fallback;
}

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  const { user, role, supabaseAdmin } = auth;
  const { searchParams } = new URL(request.url);
  const feeId = searchParams.get("feeId")?.trim();

  if (!feeId) {
    return NextResponse.json({ error: "Missing feeId parameter." }, { status: 400 });
  }

  const { data: fee, error: feeErr } = await supabaseAdmin
    .from("fee_records")
    .select("*")
    .eq("id", feeId)
    .maybeSingle();

  if (feeErr || !fee) {
    return NextResponse.json({ error: "Fee record not found." }, { status: 404 });
  }

  // Ownership check: students can only download their own receipt; admins can download any
  const isStaff = role === "admin";
  if (!isStaff && fee.student_id !== user.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const [{ data: studentProfile }, { data: siteSettings }] = await Promise.all([
    supabaseAdmin
      .from("user_profiles")
      .select("full_name, usn, student_id, branch, semester, email")
      .eq("id", fee.student_id)
      .maybeSingle(),
    supabaseAdmin
      .from("site_settings")
      .select("collegename, contactemail")
      .limit(1)
      .maybeSingle(),
  ]);

  const collegeName = safePdfText(siteSettings?.collegename, "APS College of Engineering");
  const collegeEmail = safePdfText(siteSettings?.contactemail, "");

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const black = rgb(0, 0, 0);
  const gray = rgb(0.35, 0.35, 0.35);
  const lightLine = rgb(0.78, 0.78, 0.78);
  const headerBg = rgb(0.95, 0.95, 0.95);

  const left = 50;
  const right = 545.28;
  const width = right - left;
  let y = 785;

  // Header
  page.drawText(collegeName.toUpperCase(), {
    x: left,
    y,
    size: 16,
    font: fontBold,
    color: black,
  });
  y -= 18;
  page.drawText("OFFICIAL FEE RECEIPT / STATEMENT", {
    x: left,
    y,
    size: 11,
    font: fontBold,
    color: gray,
  });
  if (collegeEmail) {
    page.drawText(collegeEmail, {
      x: right - font.widthOfTextAtSize(collegeEmail, 9),
      y: y + 18,
      size: 9,
      font,
      color: gray,
    });
  }

  y -= 14;
  page.drawLine({ start: { x: left, y }, end: { x: right, y }, thickness: 1.2, color: black });

  // Receipt Meta
  y -= 26;
  const receiptNo = `RCPT-${String(fee.id).slice(0, 8).toUpperCase()}`;
  const generatedAt = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  page.drawText(`Receipt No: ${receiptNo}`, { x: left, y, size: 10, font: fontBold, color: black });
  const dateText = `Generated: ${generatedAt}`;
  page.drawText(dateText, {
    x: right - font.widthOfTextAtSize(dateText, 10),
    y,
    size: 10,
    font,
    color: gray,
  });

  // Student Details Box
  y -= 20;
  page.drawRectangle({ x: left, y: y - 72, width, height: 72, borderColor: lightLine, borderWidth: 1 });
  const studentName = safePdfText(studentProfile?.full_name, "Student");
  const usn = safePdfText(studentProfile?.usn || studentProfile?.student_id, "N/A");
  const branch = safePdfText(studentProfile?.branch, "N/A");
  const semester = safePdfText(fee.semester || studentProfile?.semester, "N/A");

  page.drawText("STUDENT DETAILS", { x: left + 12, y: y - 16, size: 8, font: fontBold, color: gray });
  page.drawText(`Name: ${studentName}`, { x: left + 12, y: y - 34, size: 10, font: fontBold, color: black });
  page.drawText(`USN: ${usn}`, { x: left + 290, y: y - 34, size: 10, font, color: black });
  page.drawText(`Branch: ${branch}`, { x: left + 12, y: y - 52, size: 10, font, color: black });
  page.drawText(`Semester: ${semester} (${fee.year || new Date().getFullYear()})`, {
    x: left + 290,
    y: y - 52,
    size: 10,
    font,
    color: black,
  });

  // Fee Breakdown Table
  y -= 105;
  page.drawRectangle({ x: left, y: y - 24, width, height: 24, color: headerBg, borderColor: lightLine, borderWidth: 1 });
  page.drawText("FEE COMPONENT", { x: left + 12, y: y - 15, size: 9, font: fontBold, color: black });
  const amtHeading = "AMOUNT (INR)";
  page.drawText(amtHeading, {
    x: right - 12 - fontBold.widthOfTextAtSize(amtHeading, 9),
    y: y - 15,
    size: 9,
    font: fontBold,
    color: black,
  });
  y -= 24;

  const rawComponents: [string, number][] = [
    ["Tuition Fee", Number(fee.tuition_fee || 0)],
    ["Hostel Fee", Number(fee.hostel_fee || 0)],
    ["Library Fee", Number(fee.library_fee || 0)],
    ["Laboratory Fee", Number(fee.lab_fee || 0)],
    ["Other Fees", Number(fee.other_fees || 0)],
  ];
  const components: [string, number][] = rawComponents.filter(([, val]) => val > 0);

  if (components.length === 0) {
    components.push(["Total Academic Fee", Number(fee.total_amount || 0)]);
  }

  for (const [label, amount] of components) {
    page.drawRectangle({ x: left, y: y - 24, width, height: 24, borderColor: lightLine, borderWidth: 0.7 });
    page.drawText(label, { x: left + 12, y: y - 15, size: 10, font, color: black });
    const formatted = `Rs. ${amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    page.drawText(formatted, {
      x: right - 12 - font.widthOfTextAtSize(formatted, 10),
      y: y - 15,
      size: 10,
      font,
      color: black,
    });
    y -= 24;
  }

  const totalAmount = Number(fee.total_amount || 0);
  const paidAmount = Number(fee.paid_amount || 0);
  const balance = Math.max(0, totalAmount - paidAmount);

  const summaryRows: Array<[string, string, boolean]> = [
    ["Total Fee", `Rs. ${totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, true],
    ["Amount Paid", `Rs. ${paidAmount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, true],
    ["Balance Due", `Rs. ${balance.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, balance > 0],
  ];

  y -= 8;
  for (const [label, val, bold] of summaryRows) {
    page.drawText(label, { x: left + 260, y: y - 14, size: 10, font: bold ? fontBold : font, color: black });
    page.drawText(val, {
      x: right - 12 - (bold ? fontBold : font).widthOfTextAtSize(val, 10),
      y: y - 14,
      size: 10,
      font: bold ? fontBold : font,
      color: black,
    });
    y -= 20;
  }

  // Payment Status Info
  y -= 22;
  page.drawLine({ start: { x: left, y }, end: { x: right, y }, thickness: 0.7, color: lightLine });
  y -= 22;

  const statusText = safePdfText(fee.payment_status || "pending", "PENDING").toUpperCase();
  page.drawText(`Payment Status: ${statusText}`, { x: left, y, size: 10, font: fontBold, color: black });
  y -= 18;
  page.drawText(`Payment Method: ${safePdfText(fee.payment_method, "N/A")}`, { x: left, y, size: 10, font, color: gray });
  page.drawText(`Transaction ID: ${safePdfText(fee.transaction_id, "N/A")}`, { x: left + 260, y, size: 10, font, color: gray });
  y -= 18;
  page.drawText(`Due Date: ${safePdfText(fee.due_date, "N/A")}`, { x: left, y, size: 10, font, color: gray });
  const paidDate = fee.paid_at ? new Date(fee.paid_at) : null;
  page.drawText(
    `Paid On: ${paidDate && !Number.isNaN(paidDate.getTime()) ? paidDate.toLocaleDateString("en-IN") : "Not yet paid"}`,
    { x: left + 260, y, size: 10, font, color: gray }
  );

  // Footer
  page.drawLine({ start: { x: left, y: 95 }, end: { x: right, y: 95 }, thickness: 0.7, color: lightLine });
  page.drawText(
    "This is a computer-generated fee receipt/statement issued by APSConnect. No physical signature is required.",
    { x: left, y: 76, size: 8.5, font, color: gray }
  );

  const pdfBytes = await pdfDoc.save();
  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${receiptNo}-${usn.replace(/[^a-zA-Z0-9_-]/g, "")}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
