import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'lucide-react';
import { motion } from 'framer-motion';

export default function RelatedContent({ philosopherName, conceptName, onSelect }) {
  const [suggestions, setSuggestions] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (philosopherName || conceptName) {
      generateSuggestions();
    }
  }, [philosopherName, conceptName]);

  const generateSuggestions = async () => {
    setIsLoading(true);
    setSuggestions(null);

    try {
      let prompt = '';
      
      if (philosopherName) {
        prompt = `Baseado no interesse pelo filósofo ${philosopherName}, sugira conteúdo relacionado em português brasileiro:

1. 3-4 filósofos relacionados (com breve explicação de 1 frase de como se relacionam)
2. 2-3 conceitos filosóficos-chave associados (com breve descrição de 1 frase)
3. 1-2 escolas de pensamento relevantes
4. 2-3 obras essenciais para explorar (livros ou textos)`;
      } else if (conceptName) {
        prompt = `Baseado no interesse pelo conceito filosófico "${conceptName}", sugira conteúdo relacionado em português brasileiro:

1. 3-4 conceitos filosóficos relacionados (com breve explicação de 1 frase)
2. 2-3 filósofos que exploraram este conceito (com breve descrição de 1 frase)
3. 1-2 escolas de pensamento relevantes
4. 2-3 obras essenciais sobre o tema`;
      }

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            relatedPhilosophers: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  relation: { type: "string" }
                }
              }
            },
            relatedConcepts: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  description: { type: "string" }
                }
              }
            },
            schools: { type: "array", items: { type: "string" } },
            recommendedWorks: { type: "array", items: { type: "string" } }
          }
        },
        add_context_from_internet: true
      });

      setSuggestions(response);
    } catch (error) {
      console.error('Erro ao gerar sugestões:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!philosopherName && !conceptName) return null;

  if (isLoading) {
    return (
      <div className="clay-card bg-gradient-to-br from-[#B4E7CE]/20 to-[#A7C7E7]/20 p-6">
        <div className="text-center">
          <div className="clay-loader mx-auto mb-3"></div>
          <p className="text-gray-600">Encontrando conteúdo relacionado...</p>
        </div>
      </div>
    );
  }

  if (!suggestions) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="clay-card bg-gradient-to-br from-[#B4E7CE]/20 to-[#A7C7E7]/20 p-6"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="clay-icon-small bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3]">
          <Link className="w-5 h-5 text-white" />
        </div>
        <h3 className="text-2xl font-bold text-gray-800">Conteúdo Relacionado</h3>
      </div>

      <div className="space-y-6">
        {/* Related Philosophers */}
        {suggestions.relatedPhilosophers && suggestions.relatedPhilosophers.length > 0 && (
          <div>
            <h4 className="font-bold text-gray-800 mb-3">Filósofos Relacionados</h4>
            <div className="grid gap-3">
              {suggestions.relatedPhilosophers.map((phil, idx) => (
                <button
                  key={idx}
                  onClick={() => onSelect && onSelect('philosopher', phil.name)}
                  className="clay-card bg-white/50 p-4 rounded-[14px] text-left hover:scale-[1.02] transition-transform"
                >
                  <p className="font-bold text-gray-800 mb-1">{phil.name}</p>
                  <p className="text-sm text-gray-600">{phil.relation}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Related Concepts */}
        {suggestions.relatedConcepts && suggestions.relatedConcepts.length > 0 && (
          <div>
            <h4 className="font-bold text-gray-800 mb-3">Conceitos Relacionados</h4>
            <div className="grid gap-3">
              {suggestions.relatedConcepts.map((concept, idx) => (
                <button
                  key={idx}
                  onClick={() => onSelect && onSelect('concept', concept.name)}
                  className="clay-card bg-white/50 p-4 rounded-[14px] text-left hover:scale-[1.02] transition-transform"
                >
                  <p className="font-bold text-gray-800 mb-1">{concept.name}</p>
                  <p className="text-sm text-gray-600">{concept.description}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Schools */}
        {suggestions.schools && suggestions.schools.length > 0 && (
          <div>
            <h4 className="font-bold text-gray-800 mb-3">Escolas de Pensamento</h4>
            <div className="flex flex-wrap gap-2">
              {suggestions.schools.map((school, idx) => (
                <span
                  key={idx}
                  className="clay-tag px-4 py-2 bg-gradient-to-r from-[#E0BBE4]/30 to-[#FFD1DC]/30 rounded-[12px] text-sm text-gray-700"
                >
                  {school}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Recommended Works */}
        {suggestions.recommendedWorks && suggestions.recommendedWorks.length > 0 && (
          <div>
            <h4 className="font-bold text-gray-800 mb-3">Obras Recomendadas</h4>
            <ul className="space-y-2">
              {suggestions.recommendedWorks.map((work, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="clay-bullet bg-[#A7C7E7]"></span>
                  <span className="text-gray-700 text-sm flex-1">{work}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </motion.div>
  );
}