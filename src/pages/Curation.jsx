import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Sparkles, Map, FileText, Link as LinkIcon, ArrowLeft, TrendingUp, Network, Brain, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import LearningPathGenerator from '../components/curation/LearningPathGenerator';
import LearningPathTracker from '../components/curation/LearningPathTracker';
import TextSummarizer from '../components/curation/TextSummarizer';
import ConceptMapper from '../components/learning/ConceptMapper';
import QuizGenerator from '../components/learning/QuizGenerator';
import PhilosophicalDialogue from '../components/learning/PhilosophicalDialogue';

export default function Curation() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('tracker');
  const [refreshKey, setRefreshKey] = useState(0);

  const handlePathSaved = () => {
    setRefreshKey(prev => prev + 1);
    setActiveTab('tracker');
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
          className="max-w-6xl mx-auto mb-12"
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
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <div className="clay-icon bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3]">
                <Brain className="w-8 h-8 text-white" />
              </div>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-4">
              Ferramentas de IA<span className="text-[#D4A5D8]">.</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto font-medium">
              Aprenda filosofia de forma inteligente e interativa com IA
            </p>
          </div>

          {/* Tab Navigation */}
          <div className="flex flex-wrap justify-center gap-3 mb-8">
            <button
              onClick={() => setActiveTab('tracker')}
              className={`clay-pill px-5 py-3 rounded-[18px] font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'tracker'
                  ? 'bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white'
                  : 'bg-white/60 text-gray-700 hover:scale-105'
              }`}
            >
              <TrendingUp className="w-5 h-5" />
              Meus Caminhos
            </button>

            <button
              onClick={() => setActiveTab('generator')}
              className={`clay-pill px-5 py-3 rounded-[18px] font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'generator'
                  ? 'bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white'
                  : 'bg-white/60 text-gray-700 hover:scale-105'
              }`}
            >
              <Map className="w-5 h-5" />
              Criar Caminho
            </button>

            <button
              onClick={() => setActiveTab('quiz')}
              className={`clay-pill px-5 py-3 rounded-[18px] font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'quiz'
                  ? 'bg-gradient-to-br from-[#FFD1DC] to-[#E0BBE4] text-white'
                  : 'bg-white/60 text-gray-700 hover:scale-105'
              }`}
            >
              <Brain className="w-5 h-5" />
              Quiz
            </button>

            <button
              onClick={() => setActiveTab('concept-map')}
              className={`clay-pill px-5 py-3 rounded-[18px] font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'concept-map'
                  ? 'bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0] text-white'
                  : 'bg-white/60 text-gray-700 hover:scale-105'
              }`}
            >
              <Network className="w-5 h-5" />
              Mapas
            </button>

            <button
              onClick={() => setActiveTab('dialogue')}
              className={`clay-pill px-5 py-3 rounded-[18px] font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'dialogue'
                  ? 'bg-gradient-to-br from-[#E0BBE4] to-[#A7C7E7] text-white'
                  : 'bg-white/60 text-gray-700 hover:scale-105'
              }`}
            >
              <MessageCircle className="w-5 h-5" />
              Diálogos
            </button>
            
            <button
              onClick={() => setActiveTab('summarizer')}
              className={`clay-pill px-5 py-3 rounded-[18px] font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'summarizer'
                  ? 'bg-gradient-to-br from-[#B4E7CE] to-[#A7C7E7] text-white'
                  : 'bg-white/60 text-gray-700 hover:scale-105'
              }`}
            >
              <FileText className="w-5 h-5" />
              Resumir
            </button>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="max-w-6xl mx-auto">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'tracker' && <LearningPathTracker key={refreshKey} />}
            {activeTab === 'generator' && <LearningPathGenerator onPathSaved={handlePathSaved} />}
            {activeTab === 'quiz' && <QuizGenerator />}
            {activeTab === 'concept-map' && <ConceptMapper />}
            {activeTab === 'dialogue' && <PhilosophicalDialogue />}
            {activeTab === 'summarizer' && <TextSummarizer />}
          </motion.div>
        </div>

        {/* Info Cards */}
        <div className="max-w-6xl mx-auto mt-12 grid md:grid-cols-3 gap-6">
          <div className="clay-card bg-gradient-to-br from-white/40 to-white/20 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-3">🗺️ Mapas Conceituais</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Visualize relações entre conceitos filosóficos com mapas hierárquicos 
              gerados por IA, incluindo filósofos-chave e aplicações práticas.
            </p>
          </div>

          <div className="clay-card bg-gradient-to-br from-white/40 to-white/20 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-3">🧠 Quiz Personalizado</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Teste seus conhecimentos com quizzes baseados no seu progresso. 
              Questões adaptadas ao que você estudou com explicações detalhadas.
            </p>
          </div>

          <div className="clay-card bg-gradient-to-br from-white/40 to-white/20 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-3">💬 Diálogos IA</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Presencie conversas entre filósofos de diferentes épocas discutindo 
              tópicos contemporâneos com autenticidade histórica.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}