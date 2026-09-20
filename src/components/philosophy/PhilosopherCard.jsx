import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { Book, Sparkles, Heart, ExternalLink, Users, TrendingUp, Zap, Lightbulb, ChevronDown, ChevronUp, Network, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import ConceptVisualizer from './ConceptVisualizer';
import PhilosophyMap from './PhilosophyMap';

export default function PhilosopherCard({ data, onPhilosopherSelect }) {
  const queryClient = useQueryClient();
  const [showVisualizer, setShowVisualizer] = useState(false);
  const [selectedConcept, setSelectedConcept] = useState('');
  const [showMap, setShowMap] = useState(true);
  const [expandedSections, setExpandedSections] = useState({
    influences: true,
    impact: true,
    biography: false,
    ideas: true
  });

  // Check if philosopher is favorited
  const { data: favorites = [] } = useQuery({
    queryKey: ['favoritePhilosophers'],
    queryFn: () => base44.entities.FavoritePhilosopher.list(),
  });

  const isFavorited = favorites.some(fav => fav.philosopher_name === data.name);

  const favoriteMutation = useMutation({
    mutationFn: async () => {
      if (isFavorited) {
        const fav = favorites.find(f => f.philosopher_name === data.name);
        await base44.entities.FavoritePhilosopher.delete(fav.id);
      } else {
        await base44.entities.FavoritePhilosopher.create({
          philosopher_name: data.name,
          philosopher_period: data.period,
          favorite_quote: data.famousQuote,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favoritePhilosophers'] });
      toast.success(isFavorited ? 'Removido dos favoritos' : 'Adicionado aos favoritos');
    },
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleGenerateVisual = (concept) => {
    setSelectedConcept(concept);
    setShowVisualizer(true);
    // Scroll to visualizer
    setTimeout(() => {
      document.getElementById('concept-visualizer')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleMapNodeClick = (node) => {
    if (node.type === 'philosopher' || node.type === 'influence' || node.type === 'impact') {
      if (onPhilosopherSelect) {
        onPhilosopherSelect(node.label);
      }
    } else if (node.type === 'concept') {
      handleGenerateVisual(node.label);
    }
  };

  if (!data) return null;

  // Extract main concept from ideas summary for quick access
  const mainConcept = data.contributions?.[0] || data.ideasSummary?.split('.')[0] || 'Filosofia';

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      {/* Interactive Philosophy Map */}
      {showMap && (
        <PhilosophyMap
          centralNode={data}
          nodeType="philosopher"
          onNodeClick={handleMapNodeClick}
        />
      )}

      {/* Header */}
      <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/30 to-[#FFD1DC]/30 p-8 text-center">
        <h1 className="text-5xl font-bold text-gray-800 mb-3">{data.name}</h1>
        <p className="text-xl text-[#A888B5] font-medium mb-4">{data.period}</p>

        {/* Actions */}
        <div className="flex justify-center gap-3 flex-wrap">
          <button
            onClick={() => handleGenerateVisual(mainConcept)}
            className="clay-button px-6 py-3 bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0] text-white rounded-[16px] hover:scale-105 transition-transform font-semibold flex items-center gap-2"
          >
            <Lightbulb className="w-5 h-5" />
            Gerar Guia Visual
          </button>
          <button
            onClick={() => favoriteMutation.mutate()}
            className={`clay-button px-6 py-3 rounded-[16px] hover:scale-105 transition-transform font-semibold flex items-center gap-2 ${
              isFavorited
                ? 'bg-gradient-to-br from-[#D97373] to-[#E39477] text-white'
                : 'bg-white/60 text-gray-700'
            }`}
          >
            <Star className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`} />
            {isFavorited ? 'Favorito' : 'Adicionar aos Favoritos'}
          </button>
        </div>
      </div>

      {/* Resumo Executivo das Ideias - Enhanced */}
      {data.ideasSummary && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="clay-card bg-gradient-to-br from-[#A7C7E7]/30 to-[#89CFF0]/30 p-8"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="clay-icon-small bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0]">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Essência do Pensamento</h2>
          </div>
          <div className="clay-card bg-white/50 p-6 rounded-[18px]">
            <p className="text-lg text-gray-700 leading-relaxed text-center">
              {data.ideasSummary}
            </p>
          </div>
        </motion.div>
      )}

      {/* Influences and Impact - Side by Side with Enhanced Design */}
      {(data.keyInfluences || data.impactOnLaterThought) && (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Influências-Chave - Enhanced */}
          {data.keyInfluences && data.keyInfluences.length > 0 && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="clay-card bg-gradient-to-br from-[#FFD1DC]/20 to-[#E0BBE4]/20 p-6"
            >
              <button
                onClick={() => toggleSection('influences')}
                className="w-full flex items-center justify-between mb-4"
              >
                <div className="flex items-center gap-3">
                  <div className="clay-icon-small bg-gradient-to-br from-[#FFD1DC] to-[#E0BBE4]">
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800">Influências Recebidas</h3>
                </div>
                {expandedSections.influences ? (
                  <ChevronUp className="w-5 h-5 text-gray-600" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-600" />
                )}
              </button>
              
              <AnimatePresence>
                {expandedSections.influences && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <p className="text-sm text-gray-600 mb-4 italic">
                      Pensadores e movimentos que moldaram {data.name}
                    </p>
                    <div className="space-y-3">
                      {data.keyInfluences.map((influence, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="clay-card bg-white/50 p-4 rounded-[14px] hover:scale-[1.02] transition-transform"
                        >
                          <div className="flex items-start gap-3">
                            <div className="clay-icon-small bg-gradient-to-br from-[#FFD1DC] to-[#FFC0CB] flex-shrink-0">
                              <span className="text-white font-bold text-xs">{idx + 1}</span>
                            </div>
                            <div>
                              <h4 className="font-bold text-gray-800 mb-1">{influence.name}</h4>
                              <p className="text-sm text-gray-600">{influence.description}</p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* Impacto no Pensamento Posterior - Enhanced */}
          {data.impactOnLaterThought && data.impactOnLaterThought.length > 0 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="clay-card bg-gradient-to-br from-[#B4E7CE]/20 to-[#9FD8C3]/20 p-6"
            >
              <button
                onClick={() => toggleSection('impact')}
                className="w-full flex items-center justify-between mb-4"
              >
                <div className="flex items-center gap-3">
                  <div className="clay-icon-small bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3]">
                    <TrendingUp className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800">Legado e Influência</h3>
                </div>
                {expandedSections.impact ? (
                  <ChevronUp className="w-5 h-5 text-gray-600" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-600" />
                )}
              </button>
              
              <AnimatePresence>
                {expandedSections.impact && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <p className="text-sm text-gray-600 mb-4 italic">
                      Como {data.name} moldou o pensamento futuro
                    </p>
                    <div className="space-y-3">
                      {data.impactOnLaterThought.map((impact, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="clay-card bg-white/50 p-4 rounded-[14px] hover:scale-[1.02] transition-transform"
                        >
                          <div className="flex items-start gap-3">
                            <div className="clay-icon-small bg-gradient-to-br from-[#B4E7CE] to-[#A7D8C3] flex-shrink-0">
                              <span className="text-white font-bold text-xs">{idx + 1}</span>
                            </div>
                            <div>
                              <h4 className="font-bold text-gray-800 mb-1">{impact.name}</h4>
                              <p className="text-sm text-gray-600">{impact.description}</p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      )}

      {/* Biografia - Collapsible */}
      <div className="clay-card bg-gradient-to-br from-[#B4E7CE]/20 to-[#A7C7E7]/20 p-6">
        <button
          onClick={() => toggleSection('biography')}
          className="w-full flex items-center justify-between mb-3"
        >
          <div className="flex items-center gap-3">
            <div className="clay-icon-small bg-[#B4E7CE]">
              <Book className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Biografia</h2>
          </div>
          {expandedSections.biography ? (
            <ChevronUp className="w-5 h-5 text-gray-600" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-600" />
          )}
        </button>
        
        <AnimatePresence>
          {expandedSections.biography && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">{data.biography}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Principais Ideias - Collapsible */}
      <div className="clay-card bg-gradient-to-br from-[#A7C7E7]/20 to-[#E0BBE4]/20 p-6">
        <button
          onClick={() => toggleSection('ideas')}
          className="w-full flex items-center justify-between mb-3"
        >
          <div className="flex items-center gap-3">
            <div className="clay-icon-small bg-[#A7C7E7]">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Principais Ideias</h2>
          </div>
          {expandedSections.ideas ? (
            <ChevronUp className="w-5 h-5 text-gray-600" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-600" />
          )}
        </button>
        
        <AnimatePresence>
          {expandedSections.ideas && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">{data.mainIdeas}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Grid de Obras e Contribuições */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Obras Principais */}
        <div className="clay-card bg-gradient-to-br from-[#FFD1DC]/20 to-[#E0BBE4]/20 p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Obras Principais</h3>
          <ul className="space-y-2">
            {data.works?.map((work, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="clay-bullet bg-[#FFD1DC]"></span>
                <span className="text-gray-700 flex-1">{work}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Contribuições - Now with Visual Generation */}
        <div className="clay-card bg-gradient-to-br from-[#B4E7CE]/20 to-[#9FD8C3]/20 p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Contribuições</h3>
          <ul className="space-y-3">
            {data.contributions?.map((contrib, idx) => (
              <li key={idx} className="group">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 flex-1">
                    <span className="clay-bullet bg-[#B4E7CE] mt-1"></span>
                    <span className="text-gray-700 flex-1">{contrib}</span>
                  </div>
                  <button
                    onClick={() => handleGenerateVisual(contrib)}
                    className="opacity-0 group-hover:opacity-100 clay-button px-2 py-1 bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0] text-white rounded-[8px] hover:scale-105 transition-all text-xs flex items-center gap-1"
                    title="Gerar guia visual"
                  >
                    <Lightbulb className="w-3 h-3" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Citação Famosa */}
      {data.famousQuote && (
        <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/30 to-[#A7C7E7]/30 p-8 text-center">
          <Heart className="w-8 h-8 text-[#D4A5D8] mx-auto mb-4" />
          <blockquote className="text-2xl font-medium text-gray-800 italic mb-2">
            "{data.famousQuote}"
          </blockquote>
          <p className="text-[#A888B5]">— {data.name}</p>
        </div>
      )}

      {/* Links de Recursos */}
      {data.resources && data.resources.length > 0 && (
        <div className="clay-card bg-white/40 p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Recursos para Aprofundar</h3>
          <div className="grid gap-3">
            {data.resources.map((resource, idx) => (
              <a
                key={idx}
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="clay-link flex items-center justify-between p-4 rounded-[16px] bg-gradient-to-r from-[#B4E7CE]/20 to-[#A7C7E7]/20 hover:scale-[1.02] transition-transform"
              >
                <span className="text-gray-800 font-medium">{resource.title}</span>
                <ExternalLink className="w-5 h-5 text-[#A888B5]" />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Concept Visualizer Section */}
      {showVisualizer && (
        <div id="concept-visualizer" className="scroll-mt-6">
          <div className="clay-card bg-gradient-to-br from-[#A7C7E7]/30 to-[#E0BBE4]/30 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-800">Guia Visual do Conceito</h3>
              <button
                onClick={() => setShowVisualizer(false)}
                className="clay-pill px-4 py-2 bg-white/60 text-gray-700 rounded-[12px] hover:scale-105 transition-all text-sm"
              >
                Fechar
              </button>
            </div>
            <ConceptVisualizer 
              philosopherName={data.name}
              mainConcept={selectedConcept}
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}