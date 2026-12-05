import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { emailHtml, esc } from '../../shared/reflectionEmail.ts';

export default async function(req) {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

  const sr = base44.asServiceRole;
  const users = await sr.entities.User.list();
  const quotes = (await sr.entities.Quote.filter({}, { limit: 1000 })).items;

  const results = await Promise.allSettled(users.map(async (u) => {
    const mine = quotes.filter((q) => q.created_by_id === u.id);
    if (mine.length === 0) return 'skipped';
    const q = mine[Math.floor(Math.random() * mine.length)];

    await sr.entities.DailyReflection.create({
      user_id: u.id,
      user_email: u.email,
      quote_id: q.id,
      quote_text: q.text,
      philosopher: q.philosopher,
      status: 'quote_sent',
      quote_sent_at: new Date().toISOString(),
    });

    await sr.integrations.Core.SendEmail({
      to: u.email,
      subject: `Citação do dia: ${q.philosopher}`,
      html: emailHtml('Citação do dia', `<blockquote style="margin:0 0 16px;font-style:italic;color:#000000;">“${esc(q.text)}”</blockquote><p style="margin:0;font-weight:bold;color:#c85a3a;">${esc(q.philosopher)}</p>`),
    });
    return 'sent';
  }));

  const sent = results.filter((r) => r.status === 'fulfilled' && r.value === 'sent').length;
  return Response.json({ sent, total_users: users.length });
}