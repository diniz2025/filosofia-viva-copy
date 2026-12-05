import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { emailHtml, esc } from '../../shared/reflectionEmail.ts';

export default async function(req) {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

  const sr = base44.asServiceRole;
  const pending = (await sr.entities.DailyReflection.filter({ status: 'quote_sent' }, { limit: 1000 })).items;
  const concepts = (await sr.entities.FavoriteConcept.filter({}, { limit: 1000 })).items;

  const results = await Promise.allSettled(pending.map(async (r) => {
    const favorites = concepts.filter((c) => c.created_by_id === r.user_id).map((c) => c.concept_name);
    const conversation = await sr.agents.createConversation({
      agent_name: 'philosophy_assistant',
      metadata: { name: 'Reflexão diária', description: `Reflexão sobre ${r.philosopher}` },
    });

    const favoritesText = favorites.length ? favorites.join(', ') : 'nenhum conceito favorito registrado';
    const prompt = `Escreva uma única pergunta de reflexão, curta, em português brasileiro, para este usuário. ` +
      `Ela deve se relacionar com pelo menos um destes conceitos favoritos: ${favoritesText}, ` +
      `e com a citação de hoje de ${r.philosopher}: "${r.quote_text}". ` +
      `Convide a pessoa a refletir sobre a própria vida. Responda somente com a pergunta.`;

    const reply = await sr.agents.addMessage(conversation, { role: 'user', content: prompt });
    const question = reply.content;

    await sr.entities.DailyReflection.update(r.id, {
      question,
      conversation_id: conversation.id,
      status: 'question_sent',
      question_sent_at: new Date().toISOString(),
    });

    await sr.integrations.Core.SendEmail({
      to: r.user_email,
      subject: 'Uma pergunta para refletir hoje',
      html: emailHtml('Uma pergunta para refletir', `<p style="margin:0;color:#000000;">${esc(question)}</p>`),
    });
    return 'sent';
  }));

  const sent = results.filter((r) => r.status === 'fulfilled' && r.value === 'sent').length;
  return Response.json({ sent, pending: pending.length });
}