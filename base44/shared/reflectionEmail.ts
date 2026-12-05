export function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[c]);
}

export function emailHtml(title, bodyHtml) {
  return `<!DOCTYPE html><html><body style="margin:0;background:#f6f7f9;font-family:Arial,Helvetica,sans-serif;">
<div style="max-width:600px;margin:0 auto;background:#ffffff;">
<div style="background:#c85a3a;color:#000000;padding:20px 32px;font-size:20px;font-weight:bold;">Filosofia Viva</div>
<div style="padding:32px;color:#4b5563;font-size:16px;line-height:1.6;">
<h2 style="color:#000000;margin:0 0 16px;">${esc(title)}</h2>
${bodyHtml}
</div></div></body></html>`;
}