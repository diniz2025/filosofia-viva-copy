import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Network, Download, Zap, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ConceptMapper() {
  const [centralConcept, setCentralConcept] = useState('');
  const [conceptMap, setConceptMap] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateConceptMap = async () => {
    if (!centralConcept.trim()) {
      alert('Digite um conceito filosófico para mapear');
      return;
    }

    setIsGenerating(true);
    setConceptMap(null);

    try {
      const prompt = `Crie um mapa conceitual detalhado em português brasileiro para o conceito filosófico: "${centralConcept}"

O mapa deve incluir:
1. Conceito central com definição breve
2. 4-6 conceitos relacionados diretamente, cada um com:
   - Nome do conceito
   - Tipo de relação com o central (ex: "é parte de", "contrasta com", "fundamenta", "deriva de")
   - Breve explicação (1 frase)
   
3. 2-3 subconcei tos para cada conceito relacionado (conceitos de segundo nível)
4. 3-4 filósofos-chave que trabalharam com esse conceito
5. Aplicações práticas ou exemplos (2-3)
6. Questões filosóficas relacionadas (2-3)

Estruture de forma hierárquica e clara para visualização.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            centralConcept: {
              type: "object",
              properties: {
                name: { type: "string" },
                definition: { type: "string" }
              }
            },
            relatedConcepts: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  relationshipType: { type: "string" },
                  explanation: { type: "string" },
                  subConcepts: {
                    type: "array",
                    items: { type: "string" }
                  }
                }
              }
            },
            keyPhilosophers: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  contribution: { type: "string" }
                }
              }
            },
            practicalApplications: { type: "array", items: { type: "string" } },
            philosophicalQuestions: { type: "array", items: { type: "string" } }
          }
        },
        add_context_from_internet: true
      });

      setConceptMap(response);
    } catch (error) {
      console.error('Erro ao gerar mapa:', error);
      alert('Ocorreu um erro ao gerar o mapa conceitual. Tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadAsText = () => {
    if (!conceptMap) return;

    let text = `MAPA CONCEITUAL: ${conceptMap.centralConcept.name}\n\n`;
    text += `DEFINIÇÃO:\n${conceptMap.centralConcept.definition}\n\n`;
    
    text += `CONCEITOS RELACIONADOS:\n`;
    conceptMap.relatedConcepts.forEach(concept => {
      text += `\n• ${concept.name} (${concept.relationshipType})\n`;
      text += `  ${concept.explanation}\n`;
      if (concept.subConcepts.length > 0) {
        text += `  Subconceitos: ${concept.subConcepts.join(', ')}\n`;
      }
    });

    text += `\n\nFILÓSOFOS-CHAVE:\n`;
    conceptMap.keyPhilosophers.forEach(phil => {
      text += `• ${phil.name}: ${phil.contribution}\n`;
    });

    text += `\n\nAPLICAÇÕES PRÁTICAS:\n`;
    conceptMap.practicalApplications.forEach(app => {
      text += `• ${app}\n`;
    });

    text += `\n\nQUESTÕES FILOSÓFICAS:\n`;
    conceptMap.philosophicalQuestions.forEach(q => {
      text += `• ${q}\n`;
    });

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mapa-conceitual-${centralConcept.replace(/\s+/g, '-').toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const suggestedConcepts = [
    'Imperativo Categórico',
    'Dialética Hegeliana',
    'Vontade de Potência',
    'Cogito Ergo Sum',
    'Ser-no-Mundo',
    'Utilitarismo',
    'Contrato Social'
  ];

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="clay-card bg-gradient-to-br from-[#A7C7E7]/20 to-[#E0BBE4]/20 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="clay-icon-small bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0]">
            <Network className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-2xl font-bold text-gray-800">Mapeador de Conceitos</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Conceito Filosófico Central
            </label>
            <input
              type="text"
              value={centralConcept}
              onChange={(e) => setCentralConcept(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && generateConceptMap()}
              placeholder="Ex: Liberdade, Justiça, Verdade..."
              className="w-full clay-inset bg-white/60 px-4 py-3 rounded-[16px] text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#A7C7E7]/50"
            />
          </div>

          {/* Suggested Concepts */}
          <div>
            <p className="text-sm text-gray-600 mb-2">Sugestões:</p>
            <div className="flex flex-wrap gap-2">
              {suggestedConcepts.map((concept, idx) => (
                <button
                  key={idx}
                  onClick={() => setCentralConcept(concept)}
                  className="clay-tag px-3 py-1 bg-white/60 hover:bg-[#A7C7E7]/30 rounded-[10px] text-sm transition-all hover:scale-105"
                >
                  {concept}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={generateConceptMap}
            disabled={isGenerating || !centralConcept.trim()}
            className="w-full clay-button px-6 py-4 bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0] text-white font-semibold rounded-[16px] hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <>
                <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                Mapeando conexões...
              </>
            ) : (
              <>
                <Zap className="w-5 h-5" />
                Gerar Mapa Conceitual
              </>
            )}
          </button>
        </div>
      </div>

      {/* Concept Map Display */}
      <AnimatePresence>
        {conceptMap && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            {/* Central Concept */}
            <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/40 to-[#D4A5D8]/40 p-8 text-center relative">
              <button
                onClick={downloadAsText}
                className="absolute top-4 right-4 clay-button px-4 py-2 bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white rounded-[12px] hover:scale-105 transition-transform text-sm flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Baixar
              </button>
              
              <div className="clay-icon bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] mx-auto mb-4">
                <Network className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-800 mb-3">
                {conceptMap.centralConcept.name}
              </h2>
              <p className="text-gray-700 text-lg leading-relaxed max-w-3xl mx-auto">
                {conceptMap.centralConcept.definition}
              </p>
            </div>

            {/* Related Concepts */}
            <div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4 text-center">
                Conceitos Relacionados
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                {conceptMap.relatedConcepts.map((concept, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    className="clay-card bg-gradient-to-br from-[#B4E7CE]/20 to-[#A7C7E7]/20 p-6"
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <div className="clay-icon-small bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3]">
                        <span className="text-white font-bold text-sm">{idx + 1}</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="text-lg font-bold text-gray-800 mb-1">{concept.name}</h4>
                        <span className="inline-block clay-tag px-3 py-1 bg-[#A7C7E7]/30 rounded-[10px] text-xs mb-2">
                          {concept.relationshipType}
                        </span>
                        <p className="text-sm text-gray-700 mb-3">{concept.explanation}</p>
                        
                        {concept.subConcepts.length > 0 && (
                          <div>
                            <p className="text-xs font-semibold text-gray-600 mb-2">Subconceitos:</p>
                            <div className="flex flex-wrap gap-1">
                              {concept.subConcepts.map((sub, sIdx) => (
                                <span key={sIdx} className="clay-tag px-2 py-1 bg-white/60 rounded-[8px] text-xs">
                                  {sub}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Grid of Additional Info */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Key Philosophers */}
              <div className="clay-card bg-gradient-to-br from-[#FFD1DC]/20 to-[#E0BBE4]/20 p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Filósofos-Chave</h3>
                <div className="space-y-3">
                  {conceptMap.keyPhilosophers.map((phil, idx) => (
                    <div key={idx} className="clay-card bg-white/50 p-4 rounded-[14px]">
                      <p className="font-bold text-gray-800 mb-1">{phil.name}</p>
                      <p className="text-sm text-gray-600">{phil.contribution}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Practical Applications */}
              <div className="clay-card bg-gradient-to-br from-[#B4E7CE]/20 to-[#9FD8C3]/20 p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Aplicações Práticas</h3>
                <ul className="space-y-2">
                  {conceptMap.practicalApplications.map((app, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="clay-bullet bg-[#B4E7CE]"></span>
                      <span className="text-sm text-gray-700 flex-1">{app}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Philosophical Questions */}
            <div className="clay-card bg-gradient-to-br from-[#A7C7E7]/20 to-[#89CFF0]/20 p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Questões Filosóficas para Reflexão</h3>
              <div className="space-y-3">
                {conceptMap.philosophicalQuestions.map((question, idx) => (
                  <div key={idx} className="clay-card bg-white/50 p-4 rounded-[14px]">
                    <p className="text-gray-700 font-medium">❓ {question}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}