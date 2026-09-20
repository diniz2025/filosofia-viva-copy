import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Swords, Loader, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SCHOOLS = [
  'Estoicismo', 'Epicurismo', 'Platonismo', 'Aristotelismo',
  'Racionalismo', 'Empirismo', 'Existencialismo', 'Fenomenologia',
  'Utilitarismo', 'Kantismo', 'Marxismo', 'Pragmatismo',
  'Niilismo', 'Pós-modernismo', 'Filosofia Analítica', 'Budismo Filosófico'
];

export default function PhilosophyDebate() {
  const [topic, setTopic] = useState('');
  const [selectedSchools, setSelectedSchools] = useState([]);
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedSchool, setExpandedSchool] = useState(null);

  const toggleSchool = (school) => {
    setSelectedSchools(prev =>
      prev.includes(school) ? prev.filter(s => s !== school) : prev.length < 4 ? [...prev, school] : prev
    );
  };

  const handleGenerate = async () => {
    if (!topic.trim() || selectedSchools.length < 2) return;
    setIsLoading(true);
    setResult(null);

    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `Você é um especialista em filosofia. Analise o tema "${topic}" a partir das seguintes correntes filosóficas: ${selectedSchools.join(', ')}.

Para cada corrente, forneça em português brasileiro:
1. A posição central dessa corrente sobre o tema (2-3 parágrafos)
2. Os principais argumentos a favor dessa visão (3-4 pontos)
3. As principais críticas ou limitações dessa perspectiva (2-3 pontos)
4. Um representante filósofo chave dessa posição

No final, forneça:
- Uma síntese das principais divergências entre as correntes
- Possíveis pontos de convergência ou síntese
- Qual corrente você considera mais coerente para esse tema e por quê (de forma acadêmica)`,
      response_json_schema: {
        type: 'object',
        properties: {
          topic: { type: 'string' },
          schoolPerspectives: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                school: { type: 'string' },
                keyPhilosopher: { type: 'string' },
                centralPosition: { type: 'string' },
                mainArguments: { type: 'array', items: { type: 'string' } },
                criticisms: { type: 'array', items: { type: 'string' } },
                color: { type: 'string' }
              }
            }
          },
          mainDivergences: { type: 'string' },
          convergencePoints: { type: 'string' },
          academicAssessment: { type: 'string' }
        }
      },
      add_context_from_internet: true
    });

    setResult(response);
    setIsLoading(false);
  };

  const schoolColors = [
    'from-[#E0BBE4] to-[#D4A5D8]',
    'from-[#A7C7E7] to-[#89CFF0]',
    'from-[#B4E7CE] to-[#9FD8C3]',
    'from-[#FFD1DC] to-[#FFC0CB]'
  ];

  return (
    <div className="space-y-6">
      {/* Input */}
      <div className="clay-card bg-gradient-to-br from-white/60 to-white/40 p-6">
        <h3 className="font-bold text-gray-800 text-lg mb-4 flex items-center gap-2">
          <Swords className="w-5 h-5 text-[#A888B5]" />
          Debate entre Correntes Filosóficas
        </h3>

        <div className="mb-4">
          <label className="text-sm font-semibold text-gray-700 mb-2 block">Tema do debate</label>
          <input
            type="text"
            value={topic}
            onChange={e => setTopic(e.target.value)}
            placeholder="Ex: O livre-arbítrio existe? / O que é felicidade? / A morte é o fim?"
            className="w-full clay-inset bg-white/60 px-4 py-3 rounded-[14px] text-gray-800 focus:outline-none"
          />
        </div>

        <div className="mb-5">
          <label className="text-sm font-semibold text-gray-700 mb-2 block">
            Selecione 2 a 4 correntes filosóficas
            <span className="text-gray-500 font-normal ml-2">({selectedSchools.length}/4 selecionadas)</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {SCHOOLS.map(school => (
              <button
                key={school}
                onClick={() => toggleSchool(school)}
                className={`clay-pill px-3 py-2 rounded-[10px] text-sm transition-all ${
                  selectedSchools.includes(school)
                    ? 'bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white'
                    : 'bg-white/60 text-gray-700 hover:scale-105'
                }`}
              >
                {school}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={isLoading || !topic.trim() || selectedSchools.length < 2}
          className="clay-button px-6 py-3 bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white rounded-[14px] font-semibold hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {isLoading ? <><Loader className="w-4 h-4 animate-spin" /> Gerando debate...</> : <><Swords className="w-4 h-4" /> Iniciar Debate</>}
        </button>
      </div>

      {/* Results */}
      {result && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/20 to-[#A7C7E7]/20 p-6 text-center">
            <h2 className="text-2xl font-bold text-gray-800">"{result.topic}"</h2>
            <p className="text-gray-600 mt-1">Debate filosófico entre {result.schoolPerspectives?.length} correntes</p>
          </div>

          {result.schoolPerspectives?.map((s, idx) => (
            <div key={idx} className={`clay-card bg-gradient-to-br ${schoolColors[idx % schoolColors.length]}/20 p-5`}>
              <button className="w-full flex items-center justify-between" onClick={() => setExpandedSchool(expandedSchool === idx ? null : idx)}>
                <div>
                  <span className="font-bold text-gray-800 text-lg">{s.school}</span>
                  <span className="text-gray-500 text-sm ml-3">— {s.keyPhilosopher}</span>
                </div>
                {expandedSchool === idx ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
              </button>

              <AnimatePresence>
                {expandedSchool === idx && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-4 space-y-4">
                    <p className="text-gray-700 leading-relaxed">{s.centralPosition}</p>
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-2 text-sm">Principais argumentos:</h4>
                      <ul className="space-y-1">
                        {s.mainArguments?.map((arg, i) => (
                          <li key={i} className="flex gap-2 text-sm text-gray-700"><span className="text-green-600 font-bold">✓</span>{arg}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-2 text-sm">Críticas e limitações:</h4>
                      <ul className="space-y-1">
                        {s.criticisms?.map((c, i) => (
                          <li key={i} className="flex gap-2 text-sm text-gray-700"><span className="text-red-500 font-bold">✗</span>{c}</li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}

          <div className="grid md:grid-cols-3 gap-4">
            <div className="clay-card bg-gradient-to-br from-[#FFD1DC]/20 to-[#FFC0CB]/20 p-5">
              <h4 className="font-bold text-gray-800 mb-2">Principais Divergências</h4>
              <p className="text-sm text-gray-700 leading-relaxed">{result.mainDivergences}</p>
            </div>
            <div className="clay-card bg-gradient-to-br from-[#B4E7CE]/20 to-[#9FD8C3]/20 p-5">
              <h4 className="font-bold text-gray-800 mb-2">Pontos de Convergência</h4>
              <p className="text-sm text-gray-700 leading-relaxed">{result.convergencePoints}</p>
            </div>
            <div className="clay-card bg-gradient-to-br from-[#A7C7E7]/20 to-[#89CFF0]/20 p-5">
              <h4 className="font-bold text-gray-800 mb-2">Avaliação Acadêmica</h4>
              <p className="text-sm text-gray-700 leading-relaxed">{result.academicAssessment}</p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}