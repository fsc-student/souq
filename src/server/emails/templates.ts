// Arabic, right-to-left email templates. Plain HTML with inline styles (email clients ignore most CSS).
import type { EmailJob } from "../queues";

const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function layout(title: string, body: string, button?: { text: string; href: string }) {
  return `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${escape(title)}</title></head>
<body style="margin:0;background:#f1f5f9;font-family:Tahoma,Arial,sans-serif;direction:rtl;text-align:right;color:#0f172a">
  <div style="max-width:520px;margin:24px auto;background:#fff;border-radius:16px;padding:28px;border:1px solid #e2e8f0">
    <p style="margin:0 0 16px;font-size:20px;font-weight:bold;color:#155e75">سوق</p>
    <h1 style="font-size:18px;margin:0 0 12px">${escape(title)}</h1>
    <div style="font-size:15px;line-height:1.8;color:#334155">${body}</div>
    ${
      button
        ? `<p style="margin:24px 0"><a href="${button.href}" style="background:#0e7490;color:#fff;text-decoration:none;padding:12px 20px;border-radius:10px;display:inline-block">${escape(button.text)}</a></p>`
        : ""
    }
    <p style="font-size:12px;color:#94a3b8;margin-top:24px">وصلكم هالإيميل لأنكم مسجّلين بسوق.
    <a href="${siteUrl()}/notifications#email-settings" style="color:#64748b">لإيقاف هالنوع من الإيميلات</a></p>
  </div>
</body></html>`;
}

export function renderEmail(job: EmailJob): { subject: string; html: string } {
  const d = job.data;
  switch (job.template) {
    case "message":
      return {
        subject: `رسالة جديدة من ${d.senderName} عن ${d.listingTitle}`,
        html: layout(
          `وصلتكم رسالة جديدة من ${d.senderName}`,
          `<p>عن إعلان: <b>${escape(d.listingTitle)}</b></p><p style="background:#f8fafc;border-radius:10px;padding:12px">${escape(d.preview)}</p>`,
          { text: "افتحوا المحادثة", href: `${siteUrl()}/messages/${d.conversationId}` },
        ),
      };
    case "payment":
      return {
        subject: "تأكّد الدفع وصار إعلانكم مميّز",
        html: layout("تأكّد الدفع", `<p>إعلانكم <b>${escape(d.listingTitle)}</b> صار مميّز لمدة 7 أيام.</p>`, {
          text: "شوفوا الإعلان",
          href: `${siteUrl()}/listings/${d.listingId}`,
        }),
      };
    case "listing-hidden":
      return {
        subject: "إدارة سوق خبّت إعلانكم",
        html: layout(
          "انخبّى إعلانكم",
          `<p>إعلانكم <b>${escape(d.listingTitle)}</b> انخبّى من الموقع.</p><p>السبب: ${escape(d.reason)}</p><p>إذا شايفين إنو في غلط، ردّوا على هالإيميل.</p>`,
        ),
      };
  }
}
