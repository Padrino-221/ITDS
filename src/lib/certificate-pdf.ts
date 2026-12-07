import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { jsPDF } from "jspdf";

type CertificateData = {
  certificateNo: string;
  issuedAt: Date;
  learnerName: string;
  subjectName: string;
};

let cachedAssets: ReturnType<typeof loadAssets> | undefined;

function loadAssets() {
  return Promise.all([
    readFile(join(process.cwd(), "public/fonts/sg-bold.ttf"), "base64"),
    readFile(join(process.cwd(), "public/fonts/pjs-regular.ttf"), "base64"),
    readFile(join(process.cwd(), "public/fonts/pjs-semibold.ttf"), "base64"),
    readFile(join(process.cwd(), "public/fonts/pjs-bold.ttf"), "base64"),
    readFile(join(process.cwd(), "public/itds-logo-embed.png"), "base64"),
  ]);
}

function certificateAssets() {
  return cachedAssets ??= loadAssets().catch((error) => {
    cachedAssets = undefined;
    throw error;
  });
}

export async function renderCertificatePdf(certificate: CertificateData, watermarked: boolean) {
  const issuedDate = certificate.issuedAt.toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });
  const pdf = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  const [sgBold, pjsReg, pjsSemi, pjsBold, logo] = await certificateAssets();
  pdf.addFileToVFS("sg-bold.ttf", sgBold);
  pdf.addFont("sg-bold.ttf", "SpaceGrotesk", "bold");
  pdf.addFileToVFS("pjs-regular.ttf", pjsReg);
  pdf.addFont("pjs-regular.ttf", "Jakarta", "normal");
  pdf.addFileToVFS("pjs-semibold.ttf", pjsSemi);
  pdf.addFont("pjs-semibold.ttf", "Jakarta", "semibold");
  pdf.addFileToVFS("pjs-bold.ttf", pjsBold);
  pdf.addFont("pjs-bold.ttf", "Jakarta", "bold");

  const W = 297;
  const H = 210;
  const CX = W / 2;
  const FOREST_950 = "#0d2358";
  const FOREST_900 = "#0a1d49";
  const INK_SOFT = "#5a6a8a";
  const INK_SOFT_SOFT = "#808ca5";
  const GOLD_600 = "#d12655";
  const GOLD_500 = "#ec3b6a";
  const GOLD_400 = "#f05f8d";
  const GOLD_300 = "#f284a9";
  const NAVY_60 = "#6b79a0";

  const display = (size: number, color: string) => {
    pdf.setFont("SpaceGrotesk", "bold").setFontSize(size).setTextColor(color);
  };
  const body = (
    size: number,
    color: string,
    style: "normal" | "semibold" | "bold" = "semibold"
  ) => {
    pdf.setFont("Jakarta", style).setFontSize(size).setTextColor(color);
  };

  // Centering helper — jsPDF's align:"center" ignores charSpace, which
  // shifts letter-spaced text off centre. Measure the true visual width
  // (including inter-character space) and draw from a manual left offset.
  const centerText = (
    text: string,
    y: number,
    charSpace = 0,
    at: number = CX
  ) => {
    const w =
      pdf.getTextWidth(text) +
      (text.length > 1 ? (text.length - 1) * charSpace : 0);
    pdf.text(text, at - w / 2, y, { align: "left", charSpace });
  };

  const centerFittedText = (text: string, y: number) => {
    const width = pdf.getTextWidth(text);
    if (width > W - 44) pdf.setFontSize(pdf.getFontSize() * (W - 44) / width);
    centerText(text, y);
  };

  if (watermarked) {
    pdf.setFont("helvetica", "bold").setFontSize(64).setTextColor("#e9ecf2");
    pdf.text("UNOFFICIAL", CX, H / 2, { align: "center", baseline: "middle", angle: 20 });
  }

  // Frame
  pdf.setDrawColor(FOREST_950).setLineWidth(1.3);
  pdf.rect(0.65, 0.65, W - 1.3, H - 1.3);
  pdf.setDrawColor(GOLD_300).setLineWidth(0.3);
  pdf.rect(4.5, 4.5, W - 9, H - 9);

  // Corner ticks
  pdf.setDrawColor(GOLD_500).setLineWidth(1.05);
  const t = 9.5;
  const o = 0.65;
  pdf.line(o, o, o + t, o); pdf.line(o, o, o, o + t);
  pdf.line(W - o, o, W - o - t, o); pdf.line(W - o, o, W - o, o + t);
  pdf.line(o, H - o, o + t, H - o); pdf.line(o, H - o, o, H - o - t);
  pdf.line(W - o, H - o, W - o - t, H - o); pdf.line(W - o, H - o, W - o, H - o - t);

  // Logo (pre-shrunk 480px copy — see public/itds-logo-embed.png)
  const logoW = 17;
  const logoH = logoW * (2592 / 2598);
  pdf.addImage(logo, "PNG", CX - logoW / 2, 10.5, logoW, logoH);

  // Header lines
  body(8.25, INK_SOFT);
  centerText(
    "DEPARTMENT OF INFORMATION TECHNOLOGY & DECISION SCIENCES",
    34.5,
    1.65
  );
  body(7.5, INK_SOFT_SOFT);
  centerText(
    "UNIVERSITY OF ENERGY AND NATURAL RESOURCES · SUNYANI, GHANA",
    40,
    1.35
  );

  // Award motif — medal icon between rules (traced from lucide `Award`)
  pdf.setDrawColor(GOLD_400).setLineWidth(0.45);
  pdf.line(CX - 34, 52.5, CX - 6.8, 52.5);
  pdf.line(CX + 6.8, 52.5, CX + 34, 52.5);
  {
    const k = 6.6 / 24; // lucide viewBox (24) scaled to ~6.6mm
    const x0 = CX;
    const y0 = 52.5 - 3.3;
    const px = (u: number) => x0 + u * k - 3.3;
    const py = (v: number) => y0 + v * k;
    pdf.setDrawColor(GOLD_500).setLineWidth(0.5).setLineCap("round").setLineJoin("round");
    // Medal circle: <circle cx="12" cy="8" r="6"/>
    pdf.circle(px(12), py(8), 6 * k);
    // Ribbon: M15.477 12.89 L17 22 L12 19 L7 22 L8.533 12.89
    const ribbon: Array<[number, number]> = [
      [15.477, 12.89],
      [17, 22],
      [12, 19],
      [7, 22],
      [8.533, 12.89],
    ];
    for (let i = 0; i < ribbon.length - 1; i++) {
      pdf.line(
        px(ribbon[i][0]),
        py(ribbon[i][1]),
        px(ribbon[i + 1][0]),
        py(ribbon[i + 1][1])
      );
    }
  }

  display(30, FOREST_950);
  centerText("CERTIFICATE OF COMPLETION", 67, 1.1);

  body(9, INK_SOFT);
  centerText("THIS IS TO CERTIFY THAT", 83, 2.3);

  display(34, FOREST_950);
  centerFittedText(certificate.learnerName.toUpperCase(), 100);

  body(10.5, INK_SOFT, "normal");
  centerText(
    "has successfully completed all lessons and passed all course examinations for",
    111
  );

  display(21, GOLD_600);
  centerFittedText(certificate.subjectName.toUpperCase(), 123);

  body(9, INK_SOFT_SOFT);
  centerText("ITDS E-LEARNING HUB", 131, 1.6);

  // Footer
  pdf.setDrawColor("#d9e1f4").setLineWidth(0.4);
  pdf.line(22, 167, W - 22, 167);

  const cols = [64, CX, 233];
  pdf.setDrawColor(NAVY_60).setLineWidth(0.35);
  for (const cx of [cols[0], cols[2]]) {
    pdf.line(cx - 23, 177, cx + 23, 177);
  }
  display(9, FOREST_950);
  centerText("HEAD OF DEPARTMENT", 184, 0.4, cols[0]);
  centerText("COURSE INSTRUCTOR", 184, 0.4, cols[2]);
  body(7, INK_SOFT_SOFT);
  centerText("ITDS · UENR", 190, 0.8, cols[0]);
  centerText("E-LEARNING HUB", 190, 0.8, cols[2]);

  pdf.setFont("courier", "bold").setFontSize(8.5).setTextColor(FOREST_900);
  centerText(certificate.certificateNo, 183, 0.6);
  body(8, INK_SOFT);
  centerText(`ISSUED ${issuedDate.toUpperCase()}`, 190, 1);

  return pdf.output("arraybuffer");
}
