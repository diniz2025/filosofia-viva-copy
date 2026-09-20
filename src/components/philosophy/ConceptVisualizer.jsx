import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Image as ImageIcon, Download, Lightbulb, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ConceptVisualizer({ philosopherName, mainConcept }) {
  const [visualization, setVisualization] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateVisualization = async () => {
    setIsGenerating(true);
    setVisualization(null);

    try {
      // First, generate structured data for the concept
      const structuredDataPrompt = `Crie uma estrutura visual detalhada em português brasileiro para explicar o conceito filosófico "${mainConcept}" de ${philosopherName}.

Forneça:
1. Título visual impactante
2. Definição em 1-2 frases simples
3. 3-4 componentes principais do conceito (cada um com nome e breve explicação)
4. Fluxo ou processo (se aplicável) - como o conceito funciona em etapas
5. Exemplos concretos (2-3)
6. Comparações ou analogias visuais (1-2)
7. Relação com outros conceitos (2-3 conceitos relacionados)
8. Citação relevante do filósofo
9. Aplicação prática hoje

Estruture de forma visual e hierárquica.`;

      const structuredData = await base44.integrations.Core.InvokeLLM({
        prompt: structuredDataPrompt,
        response_json_schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            simpleDefinition: { type: "string" },
            mainComponents: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  explanation: { type: "string" },
                  icon: { type: "string" }
                }
              }
            },
            processFlow: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  step: { type: "string" },
                  description: { type: "string" }
                }
              }
            },
            concreteExamples: { type: "array", items: { type: "string" } },
            visualAnalogies: { type: "array", items: { type: "string" } },
            relatedConcepts: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  concept: { type: "string" },
                  relationship: { type: "string" }
                }
              }
            },
            philosopherQuote: { type: "string" },
            modernApplication: { type: "string" }
          }
        }
      });

      // Generate an image representing the concept
      const imagePrompt = `Create an educational infographic illustration showing the philosophical concept of "${mainConcept}" by ${philosopherName}. 
Style: Clean, modern, minimalist educational infographic with soft pastel colors (purple, blue, teal, pink).
Include: Central concept with connected elements, visual metaphors, flowing connections, icons, and a structured hierarchical layout.
The design should be clear, engaging, and help visualize abstract philosophical ideas.`;

      const imageResponse = await base44.integrations.Core.GenerateImage({
        prompt: imagePrompt
      });

      setVisualization({
        ...structuredData,
        imageUrl: imageResponse.url
      });

    } catch (error) {
      console.error('Erro ao gerar visualização:', error);
      alert('Ocorreu um erro ao gerar a visualização. Tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadAsText = () => {
    if (!visualization) return;

    let text = `GUIA VISUAL: ${visualization.title}\n\n`;
    text += `DEFINIÇÃO:\n${visualization.simpleDefinition}\n\n`;
    
    text += `COMPONENTES PRINCIPAIS:\n`;
    visualization.mainComponents.forEach((comp, idx) => {
      text += `\n${idx + 1}. ${comp.name}\n`;
      text += `   ${comp.explanation}\n`;
    });

    if (visualization.processFlow && visualization.processFlow.length > 0) {
      text += `\n\nFLUXO/PROCESSO:\n`;
      visualization.processFlow.forEach((step, idx) => {
        text += `${idx + 1}. ${step.step}\n`;
        text += `   ${step.description}\n`;
      });
    }

    text += `\n\nEXEMPLOS CONCRETOS:\n`;
    visualization.concreteExamples.forEach((ex, idx) => {
      text += `• ${ex}\n`;
    });

    text += `\n\nANALOGIAS:\n`;
    visualization.visualAnalogies.forEach((analogy, idx) => {
      text += `• ${analogy}\n`;
    });

    text += `\n\nCONCEITOS RELACIONADOS:\n`;
    visualization.relatedConcepts.forEach((rel) => {
      text += `• ${rel.concept}: ${rel.relationship}\n`;
    });

    text += `\n\nCITAÇÃO:\n"${visualization.philosopherQuote}"\n`;
    text += `\n\nAPLICAÇÃO MODERNA:\n${visualization.modernApplication}\n`;

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${mainConcept.replace(/\s+/g, '-').toLowerCase()}-guia-visual.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Generate Button */}
      {!visualization && (
        <div className="text-center">
          <button
            onClick={generateVisualization}
            disabled={isGenerating}
            className="clay-button px-8 py-4 bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0] text-white font-semibold rounded-[18px] hover:scale-105 transition-transform disabled:opacity-50 flex items-center gap-3 mx-auto"
          >
            {isGenerating ? (
              <>
                <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                Criando visualização...
              </>
            ) : (
              <>
                <Lightbulb className="w-6 h-6" />
                Gerar Guia Visual do Conceito
              </>
            )}
          </button>
        </div>
      )}

      {/* Loading State */}
      {isGenerating && (
        <div className="clay-card bg-gradient-to-br from-[#A7C7E7]/20 to-[#E0BBE4]/20 p-12 text-center">
          <div className="clay-loader mx-auto mb-4"></div>
          <ImageIcon className="w-12 h-12 text-[#A888B5] opacity-50 mx-auto mb-4" />
          <p className="text-gray-700 text-lg font-medium mb-2">Criando visualização...</p>
          <p className="text-gray-600 text-sm">Gerando imagem e estruturando informações</p>
        </div>
      )}

      {/* Visualization Display */}
      <AnimatePresence>
        {visualization && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Header with Actions */}
            <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/30 to-[#A7C7E7]/30 p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-3xl font-bold text-gray-800 mb-2">{visualization.title}</h2>
                  <p className="text-lg text-gray-700">{visualization.simpleDefinition}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={downloadAsText}
                    className="clay-button px-4 py-2 bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white rounded-[12px] hover:scale-105 transition-transform text-sm flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Baixar
                  </button>
                  <button
                    onClick={generateVisualization}
                    disabled={isGenerating}
                    className="clay-button px-4 py-2 bg-white/60 text-gray-700 rounded-[12px] hover:scale-105 transition-transform text-sm flex items-center gap-2"
                  >
                    <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>
            </div>

            {/* Generated Image */}
            {visualization.imageUrl && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="clay-card bg-white/60 p-4 overflow-hidden"
              >
                <img
                  src={visualization.imageUrl}
                  alt={visualization.title}
                  className="w-full h-auto rounded-[16px]"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              </motion.div>
            )}

            {/* Main Components */}
            <div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Componentes Principais</h3>
              <div className="grid md:grid-cols-2 gap-4">
                {visualization.mainComponents.map((comp, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="clay-card bg-gradient-to-br from-[#E0BBE4]/20 to-[#D4A5D8]/20 p-6"
                  >
                    <div className="flex items-start gap-3">
                      <div className="clay-icon-small bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8]">
                        <span className="text-2xl">{comp.icon || '💡'}</span>
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-800 mb-2">{comp.name}</h4>
                        <p className="text-sm text-gray-700">{comp.explanation}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Process Flow */}
            {visualization.processFlow && visualization.processFlow.length > 0 && (
              <div className="clay-card bg-gradient-to-br from-[#A7C7E7]/20 to-[#89CFF0]/20 p-6">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Fluxo do Conceito</h3>
                <div className="space-y-3">
                  {visualization.processFlow.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-4">
                      <div className="clay-icon-small bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0] flex-shrink-0">
                        <span className="text-white font-bold text-sm">{idx + 1}</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-800 mb-1">{step.step}</h4>
                        <p className="text-sm text-gray-700">{step.description}</p>
                      </div>
                      {idx < visualization.processFlow.length - 1 && (
                        <div className="text-2xl text-[#A7C7E7] -my-2">↓</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Examples and Analogies Grid */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Concrete Examples */}
              <div className="clay-card bg-gradient-to-br from-[#B4E7CE]/20 to-[#9FD8C3]/20 p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Exemplos Concretos</h3>
                <ul className="space-y-2">
                  {visualization.concreteExamples.map((example, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="clay-bullet bg-[#B4E7CE]"></span>
                      <span className="text-sm text-gray-700 flex-1">{example}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Visual Analogies */}
              <div className="clay-card bg-gradient-to-br from-[#FFD1DC]/20 to-[#E0BBE4]/20 p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Analogias Visuais</h3>
                <ul className="space-y-2">
                  {visualization.visualAnalogies.map((analogy, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="clay-bullet bg-[#FFD1DC]"></span>
                      <span className="text-sm text-gray-700 flex-1">{analogy}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Related Concepts */}
            <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/20 to-[#A7C7E7]/20 p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Conceitos Relacionados</h3>
              <div className="grid md:grid-cols-3 gap-3">
                {visualization.relatedConcepts.map((rel, idx) => (
                  <div key={idx} className="clay-card bg-white/50 p-4 rounded-[14px]">
                    <p className="font-bold text-gray-800 mb-1">{rel.concept}</p>
                    <p className="text-xs text-gray-600">{rel.relationship}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quote and Modern Application */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="clay-card bg-gradient-to-br from-[#A7C7E7]/30 to-[#89CFF0]/30 p-6 text-center">
                <div className="clay-icon-small bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0] mx-auto mb-3">
                  <span className="text-white text-lg">💬</span>
                </div>
                <p className="text-lg font-medium text-gray-800 italic mb-2">
                  "{visualization.philosopherQuote}"
                </p>
                <p className="text-sm text-gray-600">— {philosopherName}</p>
              </div>

              <div className="clay-card bg-gradient-to-br from-[#B4E7CE]/30 to-[#9FD8C3]/30 p-6">
                <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <span className="text-xl">🌍</span>
                  Aplicação Moderna
                </h4>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {visualization.modernApplication}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}