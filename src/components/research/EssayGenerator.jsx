import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { FileText, Loader, Download, Save, Check } from 'lucide-react';
import { motion } from 'framer-motion';

const ESSAY_TOPICS = [
  'O problema do livre-arbítrio',
  'A existência de Deus',
  'A natureza da consciência',
  'Ética e moral: são a mesma coisa?',
  'O que é a justiça?',
  'Filosofia da mente e inteligência artificial',
  'O sentido da vida',
  'Ceticismo e conhecimento',
];

const FOCUS_OPTIONS = [
  { label: 'Visão geral (múltiplas perspectivas)', value: 'geral' },
  { label: 'Filosofia Antiga', value: 'antiga' },
  { label: 'Filosofia Moderna (séc. XVII-XVIII)', value: 'moderna' },
  { label: 'Filosofia Contemporânea', value: 'contemporanea' },
  { label: 'Filosofia Oriental', value: 'oriental' },
];

export default function EssayGenerator() {
  const [topic, setTopic] = useState('');
  const [focus, setFocus] = useState('geral');
  const [length, setLength] = useState('medio');
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    if (!result) return;
    setIsSaving(true);
    try {
      const isAuth = await base44.auth.isAuthenticated();
      if (!isAuth) {
        alert('Faça login para salvar o ensaio na sua conta.');
        setIsSaving(false);
        return;
      }
      await base44.entities.SavedEssay.create({
        title: result.title,
        topic,
        abstract: result.abstract,
        introduction: result.introduction,
        body: JSON.stringify(result.bodyParagraphs || []),
        conclusion: result.conclusion,
        references: JSON.stringify(result.references || []),
        focus,
        length,
      });
      setSaved(true);
    } catch (e) {
      console.error(e);
      alert('Não foi possível salvar o ensaio. Faça login para continuar.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setIsLoading(true);
    setResult(null);

    const lengthGuide = {
      curto: '400-600 palavras, 3 parágrafos',
      medio: '700-1000 palavras, 5-6 parágrafos',
      longo: '1200-1600 palavras, 8-10 parágrafos'
    };

    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `Você é um filósofo acadêmico. Escreva um ensaio filosófico rigoroso e bem fundamentado em português brasileiro sobre o tema: "${topic}".

Foco: ${focus === 'geral' ? 'múltiplas perspectivas filosóficas' : `Filosofia ${focus}`}
Tamanho: ${lengthGuide[length]}

O ensaio deve:
1. Ter uma introdução que apresente o problema filosófico claramente
2. Desenvolver os principais argumentos com referência a filósofos e obras reais
3. Apresentar pelo menos 2-3 perspectivas filosóficas diferentes sobre o tema
4. Incluir contra-argumentos e respostas a eles
5. Ter uma conclusão que sintetize as ideias e aponte caminhos futuros
6. Citar ao menos 4-5 filósofos ou obras específicas como fontes

Forneça também:
- Uma lista das fontes/referências usadas
- 3-4 perguntas abertas para reflexão
- Um glossário dos termos filosóficos técnicos usados`,
      response_json_schema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          abstract: { type: 'string' },
          introduction: { type: 'string' },
          bodyParagraphs: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                subtitle: { type: 'string' },
                content: { type: 'string' }
              }
            }
          },
          conclusion: { type: 'string' },
          references: { type: 'array', items: { type: 'string' } },
          reflectionQuestions: { type: 'array', items: { type: 'string' } },
          glossary: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                term: { type: 'string' },
                definition: { type: 'string' }
              }
            }
          }
        }
      },
      add_context_from_internet: true
    });

    setResult(response);
    setIsLoading(false);
  };

  const handleDownload = () => {
    if (!result) return;
    const paragraphs = result.bodyParagraphs?.map(p => `${p.subtitle}\n\n${p.content}`).join('\n\n') || '';
    const refs = result.references?.map((r, i) => `${i + 1}. ${r}`).join('\n') || '';
    const glossary = result.glossary?.map(g => `${g.term}: ${g.definition}`).join('\n') || '';
    const questions = result.reflectionQuestions?.map((q, i) => `${i + 1}. ${q}`).join('\n') || '';

    const text = `${result.title}\n\nResumo: ${result.abstract}\n\nIntrodução\n\n${result.introduction}\n\n${paragraphs}\n\nConclusão\n\n${result.conclusion}\n\nReferências\n${refs}\n\nQuestões para reflexão\n${questions}\n\nGlossário\n${glossary}`;

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ensaio-${topic.slice(0, 30).replace(/\s+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="clay-card bg-gradient-to-br from-white/60 to-white/40 p-6">
        <h3 className="font-bold text-gray-800 text-lg mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-[#A888B5]" />
          Gerar Ensaio Filosófico
        </h3>

        <div className="mb-4">
          <label className="text-sm font-semibold text-gray-700 mb-2 block">Tópico do ensaio</label>
          <input
            type="text"
            value={topic}
            onChange={e => setTopic(e.target.value)}
            placeholder="Digite um tema filosófico..."
            className="w-full clay-inset bg-white/60 px-4 py-3 rounded-[14px] text-gray-800 focus:outline-none"
          />
          <div className="flex flex-wrap gap-2 mt-2">
            {ESSAY_TOPICS.map((t, i) => (
              <button key={i} onClick={() => setTopic(t)}
                className="clay-pill px-3 py-1.5 rounded-[10px] text-xs bg-white/60 text-gray-700 hover:scale-105 transition-all">
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mb-5">
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Foco filosófico</label>
            <div className="space-y-2">
              {FOCUS_OPTIONS.map(opt => (
                <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="focus" value={opt.value} checked={focus === opt.value}
                    onChange={() => setFocus(opt.value)} className="accent-[#A888B5]" />
                  <span className="text-sm text-gray-700">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Tamanho do ensaio</label>
            <div className="space-y-2">
              {[{v:'curto', l:'Curto (~500 palavras)'}, {v:'medio', l:'Médio (~800 palavras)'}, {v:'longo', l:'Longo (~1400 palavras)'}].map(opt => (
                <label key={opt.v} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="length" value={opt.v} checked={length === opt.v}
                    onChange={() => setLength(opt.v)} className="accent-[#A888B5]" />
                  <span className="text-sm text-gray-700">{opt.l}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={isLoading || !topic.trim()}
          className="clay-button px-6 py-3 bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white rounded-[14px] font-semibold hover:scale-105 transition-transform disabled:opacity-50 flex items-center gap-2"
        >
          {isLoading ? <><Loader className="w-4 h-4 animate-spin" /> Escrevendo ensaio...</> : <><FileText className="w-4 h-4" /> Gerar Ensaio</>}
        </button>
      </div>

      {result && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          {/* Title & Abstract */}
          <div className="clay-card bg-gradient-to-br from-[#B4E7CE]/20 to-[#A7C7E7]/20 p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-3">{result.title}</h2>
                <p className="text-gray-600 italic leading-relaxed">{result.abstract}</p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button
                  onClick={handleSave}
                  disabled={isSaving || saved}
                  className={`clay-button px-4 py-2 rounded-[12px] hover:scale-105 transition-all flex items-center gap-2 text-sm whitespace-nowrap ${
                    saved
                      ? 'bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white'
                      : 'bg-white/60 text-gray-700'
                  } disabled:opacity-60`}
                >
                  {saved ? <><Check className="w-4 h-4" /> Salvo!</> : isSaving ? <><Loader className="w-4 h-4 animate-spin" /> Salvando...</> : <><Save className="w-4 h-4" /> Salvar</>}
                </button>
                <button onClick={handleDownload}
                  className="clay-button px-4 py-2 bg-white/60 text-gray-700 rounded-[12px] hover:scale-105 transition-all flex items-center gap-2 text-sm whitespace-nowrap">
                  <Download className="w-4 h-4" /> Baixar
                </button>
              </div>
            </div>
          </div>

          {/* Essay Body */}
          <div className="clay-card bg-white/60 p-6 space-y-5">
            <div>
              <h3 className="font-bold text-gray-800 text-lg mb-3">Introdução</h3>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">{result.introduction}</p>
            </div>

            {result.bodyParagraphs?.map((para, idx) => (
              <div key={idx} className="border-l-2 border-[#E0BBE4] pl-4">
                <h3 className="font-bold text-gray-800 mb-2">{para.subtitle}</h3>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">{para.content}</p>
              </div>
            ))}

            <div className="border-l-2 border-[#B4E7CE] pl-4">
              <h3 className="font-bold text-gray-800 mb-2">Conclusão</h3>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">{result.conclusion}</p>
            </div>
          </div>

          {/* References */}
          {result.references?.length > 0 && (
            <div className="clay-card bg-white/40 p-5">
              <h4 className="font-bold text-gray-800 mb-3">Referências</h4>
              <ol className="space-y-1">
                {result.references.map((ref, i) => (
                  <li key={i} className="text-sm text-gray-700 flex gap-2">
                    <span className="text-gray-400 font-mono">{i + 1}.</span>{ref}
                  </li>
                ))}
              </ol>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            {result.reflectionQuestions?.length > 0 && (
              <div className="clay-card bg-gradient-to-br from-[#FFD1DC]/20 to-[#E0BBE4]/20 p-5">
                <h4 className="font-bold text-gray-800 mb-3">Questões para Reflexão</h4>
                <ol className="space-y-2">
                  {result.reflectionQuestions.map((q, i) => (
                    <li key={i} className="text-sm text-gray-700 flex gap-2">
                      <span className="text-[#A888B5] font-bold">{i + 1}.</span>{q}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {result.glossary?.length > 0 && (
              <div className="clay-card bg-gradient-to-br from-[#A7C7E7]/20 to-[#89CFF0]/20 p-5">
                <h4 className="font-bold text-gray-800 mb-3">Glossário</h4>
                <dl className="space-y-2">
                  {result.glossary.map((g, i) => (
                    <div key={i}>
                      <dt className="text-sm font-bold text-gray-800">{g.term}</dt>
                      <dd className="text-xs text-gray-600 ml-2">{g.definition}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}