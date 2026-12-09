type EmailAction = { label: string; url: string };
type EmailContent = {
  section: string;
  title: string;
  paragraphs: string[];
  details?: { label: string; value: string }[];
  actions?: EmailAction[];
  note?: string;
};

const navy = "#0d2358";
const pink = "#ec3b6a";
const paper = "#f8f9fc";
const ink = "#405173";
const border = "#dbe3f2";
const site = process.env.NEXT_PUBLIC_SITE_URL || "https://itdsuenr.com";
const emailFont = "'Plus Jakarta Sans',Arial,Helvetica,sans-serif";

function escapeHtml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function paragraph(text: string): string {
  return `<p style="margin:0 0 16px;color:${ink};font-size:16px;line-height:25px;overflow-wrap:anywhere">${escapeHtml(text).replace(/\r?\n/g, "<br>")}</p>`;
}

export function renderItdsEmail({ section, title, paragraphs, details = [], actions = [], note }: EmailContent) {
  const links = actions.filter(({ url }) => /^https?:\/\//i.test(url));
  const rows = details.map(({ label, value }) => `
    <tr><td style="padding:8px 12px;color:${ink};font-size:13px;vertical-align:top">${escapeHtml(label)}</td>
    <td style="padding:8px 12px;color:${navy};font-size:14px;overflow-wrap:anywhere"><strong>${escapeHtml(value)}</strong></td></tr>`).join("");
  const buttons = links.map(({ label, url }, index) => `
    <table role="presentation" style="margin:0 0 8px;border-collapse:separate"><tr>
      <td bgcolor="${index === 0 ? navy : paper}" style="border:1px solid ${index === 0 ? navy : border};border-radius:8px">
        <a href="${escapeHtml(url)}" style="display:inline-block;padding:12px 17px;color:${index === 0 ? "#ffffff" : navy};font-weight:bold;font-size:14px;line-height:20px;text-decoration:none">${escapeHtml(label)}</a>
      </td>
    </tr></table>`).join("");

  const text = [
    "ITDS · UENR", section, title, paragraphs.join("\n\n"),
    details.map(({ label, value }) => `${label}: ${value}`).join("\n"),
    links.map(({ label, url }) => `${label}: ${url}`).join("\n"),
    note, "Questions? Reply to this email or contact itdsuenr.support@gmail.com.",
  ].filter(Boolean).join("\n\n");

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title>
<style>
  @font-face { font-family:'Plus Jakarta Sans'; src:url('${escapeHtml(new URL("/fonts/pjs-regular.ttf", site).href)}') format('truetype'); font-style:normal; font-weight:400; }
  @font-face { font-family:'Plus Jakarta Sans'; src:url('${escapeHtml(new URL("/fonts/pjs-bold.ttf", site).href)}') format('truetype'); font-style:normal; font-weight:700; }
</style>
</head>
<body style="margin:0;padding:0;background:${paper};font-family:${emailFont}">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="${paper}" style="background:${paper};font-family:${emailFont}">
<tr><td align="center" style="padding:22px 12px">
<!--[if mso]><table role="presentation" width="600"><tr><td><![endif]-->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#ffffff" style="width:100%;max-width:600px;text-align:left;border:1px solid ${border};border-radius:16px;border-collapse:separate;overflow:hidden">
  <tr><td bgcolor="${navy}" style="padding:18px 22px;border-bottom:4px solid ${pink}">
    <table role="presentation" cellspacing="0" cellpadding="0"><tr>
      <td valign="middle" style="padding-right:12px"><img src="${escapeHtml(new URL("/itds-logo.png", site).href)}" alt="" width="40" height="40" style="display:block;border-radius:8px;background:#ffffff"></td>
      <td valign="middle" style="font-family:${emailFont};color:#ffffff;font-size:19px;line-height:23px;font-weight:bold">ITDS<span style="color:${pink}"> · </span>UENR<br><span style="font-family:${emailFont};font-size:11px;line-height:16px;font-weight:normal;color:#e5ebfb">Information Technology &amp; Decision Sciences</span></td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:22px">
    <p style="margin:0 0 8px;color:#a31947;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase">${escapeHtml(section)}</p>
    <h1 style="font-family:${emailFont};margin:0 0 16px;color:${navy};font-size:26px;line-height:32px;overflow-wrap:anywhere">${escapeHtml(title)}</h1>
    ${paragraphs.map(paragraph).join("")}
    ${rows ? `<table role="presentation" width="100%" bgcolor="${paper}" style="margin-bottom:16px;border-radius:8px">${rows}</table>` : ""}
    ${buttons}
    ${note ? `<p style="margin:12px 0 0;color:${ink};font-size:13px;line-height:20px">${escapeHtml(note)}</p>` : ""}
  </td></tr>
  <tr><td bgcolor="${paper}" style="padding:16px 22px;border-top:1px solid ${border};color:${ink};font-size:12px;line-height:19px">
    University of Energy and Natural Resources<br>
    Questions? Reply to this email or contact <a href="mailto:itdsuenr.support@gmail.com" style="color:${navy};text-decoration:underline">itdsuenr.support@gmail.com</a>.
  </td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body></html>`;

  return { html, text };
}
