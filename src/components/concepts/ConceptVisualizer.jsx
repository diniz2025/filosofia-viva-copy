import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Lightbulb, Image as ImageIcon, Loader2, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ConceptVisualizer({ concept, onVisualizationGenerated }) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [visualization, setVisualization] = useState(null);

  const generateVisualization = async () => {
    setIsGenerating(true);
    
    try {
      // First, get detailed explanation of the concept
      const conceptData = await base44.integrations.Core.InvokeLLM({
        prompt: `Forneça uma explicação detalhada em português brasileiro sobre o conceito filosófico: "${concept}".
        
        Inclua:
        1. Uma definição clara e concisa
        2. O filósofo ou escola de pensamento que originou o conceito
        3. Contexto histórico
        4. Explicação detalhada do conceito (2-3 parágrafos)
        5. Exemplo prático ou analogia
        6. Relevância contemporânea
        7. Descrição visual detalhada para criar uma ilustração (seja específico sobre elementos visuais, símbolos, cores, composição)`,
        response_json_schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            definition: { type: "string" },
            philosopher: { type: "string" },
            context: { type: "string" },
            explanation: { type: "string" },
            example: { type: "string" },
            relevance: { type: "string" },
            visualDescription: { type: "string" }
          }
        }
      });

      // Generate visual representation
      const imagePrompt = `Create a beautiful, educational illustration representing the philosophical concept: "${concept}". 
      
      Visual description: ${conceptData.visualDescription}
      
      Style: Clean, modern, artistic interpretation with symbolic elements. Use meaningful colors and clear composition. The image should be conceptual and abstract while being visually appealing and easy to understand. Avoid text in the image.`;

      const imageResult = await base44.integrations.Core.GenerateImage({
        prompt: imagePrompt
      });

      setVisualization({
        ...conceptData,
        imageUrl: imageResult.url
      });

      if (onVisualizationGenerated) {
        onVisualizationGenerated({
          ...conceptData,
          imageUrl: imageResult.url
        });
      }

    } catch (error) {
      console.error('Erro ao gerar visualização:', error);
      alert('Ocorreu um erro ao gerar a visualização. Tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {!visualization && !isGenerating && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="clay-card bg-gradient-to-br from-[#E0BBE4]/20 to-[#A7C7E7]/20 p-8 text-center"
        >
          <Lightbulb className="w-16 h-16 text-[#A888B5] mx-auto mb-4 opacity-50" />
          <h3 className="text-2xl font-bold text-gray-800 mb-2">{concept}</h3>
          <p className="text-gray-600 mb-6">
            Clique para gerar uma explicação visual e detalhada deste conceito
          </p>
          <button
            onClick={generateVisualization}
            className="clay-button px-8 py-4 bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white font-semibold rounded-[16px] hover:scale-105 transition-transform flex items-center gap-2 mx-auto"
          >
            <ImageIcon className="w-5 h-5" />
            Gerar Visualização
          </button>
        </motion.div>
      )}

      {isGenerating && (
        <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/20 to-[#FFD1DC]/20 p-12 text-center">
          <div className="clay-loader mx-auto mb-6"></div>
          <Loader2 className="w-12 h-12 text-[#A888B5] mx-auto mb-4 opacity-50 animate-spin" />
          <p className="text-gray-700 text-lg font-medium mb-2">Criando visualização...</p>
          <p className="text-gray-600 text-sm">Gerando imagem e explicação detalhada</p>
        </div>
      )}

      <AnimatePresence>
        {visualization && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Title and Philosopher */}
            <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/30 to-[#D4A5D8]/30 p-6 text-center">
              <h2 className="text-3xl font-bold text-gray-800 mb-2">{visualization.title}</h2>
              <p className="text-lg text-[#A888B5] font-semibold">{visualization.philosopher}</p>
            </div>

            {/* Visual Image */}
            <div className="clay-card bg-white/40 p-4">
              <div className="relative rounded-[20px] overflow-hidden">
                <img 
                  src={visualization.imageUrl} 
                  alt={visualization.title}
                  className="w-full h-auto"
                />
                <a
                  href={visualization.imageUrl}
                  download={`${visualization.title}.png`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute top-4 right-4 clay-icon-small bg-white/90 hover:bg-white transition-all"
                >
                  <Download className="w-4 h-4 text-gray-700" />
                </a>
              </div>
            </div>

            {/* Definition */}
            <div className="clay-card bg-gradient-to-br from-[#B4E7CE]/20 to-[#9FD8C3]/20 p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-3 flex items-center gap-2">
                <div className="clay-icon-small bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3]">
                  <Lightbulb className="w-4 h-4 text-white" />
                </div>
                Definição
              </h3>
              <p className="text-gray-700 leading-relaxed">{visualization.definition}</p>
            </div>

            {/* Context and Explanation Grid */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="clay-card bg-gradient-to-br from-[#A7C7E7]/20 to-[#89CFF0]/20 p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-3">Contexto Histórico</h3>
                <p className="text-gray-700 leading-relaxed">{visualization.context}</p>
              </div>

              <div className="clay-card bg-gradient-to-br from-[#FFD1DC]/20 to-[#FFC0CB]/20 p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-3">Exemplo Prático</h3>
                <p className="text-gray-700 leading-relaxed">{visualization.example}</p>
              </div>
            </div>

            {/* Detailed Explanation */}
            <div className="clay-card bg-gradient-to-br from-white/50 to-white/30 p-8">
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Explicação Detalhada</h3>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">{visualization.explanation}</p>
            </div>

            {/* Contemporary Relevance */}
            <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/20 to-[#A7C7E7]/20 p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-3">Relevância Contemporânea</h3>
              <p className="text-gray-700 leading-relaxed">{visualization.relevance}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}