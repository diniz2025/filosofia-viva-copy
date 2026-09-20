import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Lightbulb, Image as ImageIcon, ArrowLeft, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';
import ConceptCard from '../components/concepts/ConceptCard';
import ConceptVisualizer from '../components/concepts/ConceptVisualizer';
import CustomConceptInput from '../components/concepts/CustomConceptInput';

export default function Concepts() {
  const navigate = useNavigate();
  const [selectedConcept, setSelectedConcept] = useState(null);
  const [visualization, setVisualization] = useState(null);

  const handleConceptSelect = (concept) => {
    setSelectedConcept(concept);
    setVisualization(null);
  };

  const handleNewConcept = () => {
    setSelectedConcept(null);
    setVisualization(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F0F6] via-[#E8F5F0] to-[#EBF4FB] relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="fixed top-20 left-10 w-64 h-64 bg-[#E0BBE4]/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="fixed bottom-20 right-10 w-80 h-80 bg-[#B4E7CE]/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#A7C7E7]/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>

      <div className="relative z-10 px-6 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-7xl mx-auto mb-12"
        >
          <button
            onClick={() => navigate(createPageUrl('Home'))}
            className="clay-pill px-4 py-2 bg-white/60 text-gray-700 rounded-[16px] hover:scale-105 transition-all mb-6 inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </button>

          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-4 mb-6">
              <div className="clay-icon bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8]">
                <Lightbulb className="w-8 h-8 text-white" />
              </div>
              <div className="clay-icon bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3]">
                <ImageIcon className="w-8 h-8 text-white" />
              </div>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-4">
              Conceitos Visuais<span className="text-[#D4A5D8]">.</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto font-medium">
              Entenda conceitos filosóficos complexos através de visualizações e explicações detalhadas geradas por IA
            </p>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto">
          {!selectedConcept ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              {/* Custom Concept Input */}
              <CustomConceptInput onConceptSubmit={handleConceptSelect} />

              {/* Popular Concepts */}
              <div>
                <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">
                  Conceitos Populares
                </h2>
                <ConceptCard onConceptSelect={handleConceptSelect} />
              </div>

              {/* Info Card */}
              <div className="clay-card bg-gradient-to-br from-white/40 to-white/20 p-8 text-center max-w-2xl mx-auto">
                <ImageIcon className="w-12 h-12 text-[#A888B5] opacity-50 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-800 mb-3">Como Funciona?</h3>
                <p className="text-gray-600 leading-relaxed">
                  Selecione um conceito filosófico ou digite o seu próprio. Nossa IA irá gerar 
                  uma ilustração visual única e uma explicação detalhada para ajudá-lo a entender 
                  melhor ideias filosóficas complexas através de elementos visuais e analogias.
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {/* Back Button */}
              <div className="text-center mb-8">
                <button
                  onClick={handleNewConcept}
                  className="clay-pill px-6 py-3 bg-white/60 text-gray-700 rounded-[16px] hover:scale-105 transition-all font-semibold inline-flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Explorar Outro Conceito
                </button>
              </div>

              {/* Concept Visualizer */}
              <ConceptVisualizer
                concept={selectedConcept}
                onVisualizationGenerated={setVisualization}
              />
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}