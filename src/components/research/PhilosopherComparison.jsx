import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { GitCompare, Loader, ArrowLeftRight } from 'lucide-react';
import { motion } from 'framer-motion';

const SUGGESTED_PAIRS = [
  ['Platão', 'Aristóteles'],
  ['Kant', 'Hume'],
  ['Sartre', 'Camus'],
  ['Marx', 'Nietzsche'],
  ['Sócrates', 'Sofistas'],
  ['Descartes', 'Spinoza'],
];

export default function PhilosopherComparison() {
  const [phil1, setPhil1] = useState('');
  const [phil2, setPhil2] = useState('');
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleCompare = async () => {
    if (!phil1.trim() || !phil2.trim()) return;
    setIsLoading(true);
    setResult(null);

    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `Compare e contraste detalhadamente os filósofos "${phil1}" e "${phil2}" em português brasileiro.

Forneça uma análise estruturada incluindo:
1. Contexto histórico de cada um (época, influências, legado)
2. Comparação em 5-6 dimensões filosóficas chave (ex: epistemologia, ética, metafísica, política, visão de natureza humana, método filosófico)
3. Para cada dimensão: a posição de cada filósofo e o que os une ou separa
4. Principais pontos de concordância entre eles
5. Principais pontos de discordância
6. Influências mútuas (se houver)
7. Relevância atual de cada pensamento
8. Uma citação representativa de cada filósofo para cada dimensão (se disponível)`,
      response_json_schema: {
        type: 'object',
        properties: {
          philosopher1: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              period: { type: 'string' },
              context: { type: 'string' },
              quote: { type: 'string' }
            }
          },
          philosopher2: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              period: { type: 'string' },
              context: { type: 'string' },
              quote: { type: 'string' }
            }
          },
          dimensions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                phil1Position: { type: 'string' },
                phil2Position: { type: 'string' },
                relationship: { type: 'string' },
                verdict: { type: 'string', enum: ['concordam', 'discordam', 'parcialmente'] }
              }
            }
          },
          agreements: { type: 'array', items: { type: 'string' } },
          disagreements: { type: 'array', items: { type: 'string' } },
          mutualInfluences: { type: 'string' },
          modernRelevance: { type: 'string' }
        }
      },
      add_context_from_internet: true
    });

    setResult(response);
    setIsLoading(false);
  };

  const verdictColor = {
    concordam: 'bg-green-100 text-green-700 border-green-200',
    discordam: 'bg-red-100 text-red-700 border-red-200',
    parcialmente: 'bg-yellow-100 text-yellow-700 border-yellow-200'
  };

  return (
    <div className="space-y-6">
      <div className="clay-card bg-gradient-to-br from-white/60 to-white/40 p-6">
        <h3 className="font-bold text-gray-800 text-lg mb-4 flex items-center gap-2">
          <GitCompare className="w-5 h-5 text-[#A888B5]" />
          Comparar Dois Filósofos
        </h3>

        <div className="grid md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Primeiro filósofo</label>
            <input
              type="text"
              value={phil1}
              onChange={e => setPhil1(e.target.value)}
              placeholder="Ex: Platão"
              className="w-full clay-inset bg-white/60 px-4 py-3 rounded-[14px] text-gray-800 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Segundo filósofo</label>
            <input
              type="text"
              value={phil2}
              onChange={e => setPhil2(e.target.value)}
              placeholder="Ex: Aristóteles"
              className="w-full clay-inset bg-white/60 px-4 py-3 rounded-[14px] text-gray-800 focus:outline-none"
            />
          </div>
        </div>

        <div className="mb-5">
          <p className="text-sm text-gray-600 mb-2">Sugestões de pares:</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_PAIRS.map(([a, b], idx) => (
              <button key={idx} onClick={() => { setPhil1(a); setPhil2(b); }}
                className="clay-pill px-3 py-1.5 rounded-[10px] text-sm bg-white/60 text-gray-700 hover:scale-105 transition-all">
                {a} × {b}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleCompare}
          disabled={isLoading || !phil1.trim() || !phil2.trim()}
          className="clay-button px-6 py-3 bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0] text-white rounded-[14px] font-semibold hover:scale-105 transition-transform disabled:opacity-50 flex items-center gap-2"
        >
          {isLoading ? <><Loader className="w-4 h-4 animate-spin" /> Comparando...</> : <><ArrowLeftRight className="w-4 h-4" /> Comparar</>}
        </button>
      </div>

      {result && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          {/* Header */}
          <div className="grid md:grid-cols-2 gap-4">
            {[result.philosopher1, result.philosopher2].map((p, idx) => (
              <div key={idx} className={`clay-card p-5 ${idx === 0 ? 'bg-gradient-to-br from-[#E0BBE4]/30 to-[#D4A5D8]/20' : 'bg-gradient-to-br from-[#A7C7E7]/30 to-[#89CFF0]/20'}`}>
                <h3 className="text-xl font-bold text-gray-800">{p?.name}</h3>
                <p className="text-sm text-gray-500 mb-2">{p?.period}</p>
                <p className="text-sm text-gray-700 leading-relaxed">{p?.context}</p>
                {p?.quote && <blockquote className="mt-3 text-sm italic text-gray-600 border-l-2 border-gray-300 pl-3">"{p.quote}"</blockquote>}
              </div>
            ))}
          </div>

          {/* Dimensions Table */}
          <div className="clay-card bg-white/50 p-5">
            <h4 className="font-bold text-gray-800 mb-4 text-lg">Comparação por Dimensões</h4>
            <div className="space-y-4">
              {result.dimensions?.map((dim, idx) => (
                <div key={idx} className="clay-card bg-white/40 p-4 rounded-[14px]">
                  <div className="flex items-center justify-between mb-3">
                    <h5 className="font-bold text-gray-800">{dim.name}</h5>
                    <span className={`text-xs px-3 py-1 rounded-full border font-semibold ${verdictColor[dim.verdict] || verdictColor['parcialmente']}`}>
                      {dim.verdict}
                    </span>
                  </div>
                  <div className="grid md:grid-cols-2 gap-3 mb-2">
                    <div className="bg-[#E0BBE4]/20 p-3 rounded-[10px]">
                      <p className="text-xs font-bold text-[#A888B5] mb-1">{result.philosopher1?.name}</p>
                      <p className="text-sm text-gray-700">{dim.phil1Position}</p>
                    </div>
                    <div className="bg-[#A7C7E7]/20 p-3 rounded-[10px]">
                      <p className="text-xs font-bold text-[#5B7C99] mb-1">{result.philosopher2?.name}</p>
                      <p className="text-sm text-gray-700">{dim.phil2Position}</p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 italic">{dim.relationship}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Agreements / Disagreements */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="clay-card bg-gradient-to-br from-[#B4E7CE]/20 to-[#9FD8C3]/20 p-5">
              <h4 className="font-bold text-gray-800 mb-3">✓ Concordâncias</h4>
              <ul className="space-y-2">
                {result.agreements?.map((a, i) => <li key={i} className="text-sm text-gray-700 flex gap-2"><span className="text-green-500">•</span>{a}</li>)}
              </ul>
            </div>
            <div className="clay-card bg-gradient-to-br from-[#FFD1DC]/20 to-[#FFC0CB]/20 p-5">
              <h4 className="font-bold text-gray-800 mb-3">✗ Discordâncias</h4>
              <ul className="space-y-2">
                {result.disagreements?.map((d, i) => <li key={i} className="text-sm text-gray-700 flex gap-2"><span className="text-red-400">•</span>{d}</li>)}
              </ul>
            </div>
          </div>

          {(result.mutualInfluences || result.modernRelevance) && (
            <div className="grid md:grid-cols-2 gap-4">
              {result.mutualInfluences && (
                <div className="clay-card bg-white/40 p-5">
                  <h4 className="font-bold text-gray-800 mb-2">Influências Mútuas</h4>
                  <p className="text-sm text-gray-700 leading-relaxed">{result.mutualInfluences}</p>
                </div>
              )}
              {result.modernRelevance && (
                <div className="clay-card bg-white/40 p-5">
                  <h4 className="font-bold text-gray-800 mb-2">Relevância Atual</h4>
                  <p className="text-sm text-gray-700 leading-relaxed">{result.modernRelevance}</p>
                </div>
              )}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}