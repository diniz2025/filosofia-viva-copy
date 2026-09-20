import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Clock, ArrowLeft, Filter, Network, Users, BookOpen, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import TimelineEvent from '../components/timeline/TimelineEvent';
import EraSelector from '../components/timeline/EraSelector';
import TimelineLoader from '../components/timeline/TimelineLoader';

const philosophicalSchools = [
  'Todos',
  'Filosofia Antiga',
  'Estoicismo',
  'Epicurismo',
  'Escolástica',
  'Racionalismo',
  'Empirismo',
  'Idealismo',
  'Existencialismo',
  'Fenomenologia',
  'Utilitarismo',
  'Marxismo',
  'Pragmatismo',
  'Filosofia Analítica',
  'Pós-modernismo'
];

const keyConceptsForFilter = [
  'Todos',
  'Ética',
  'Metafísica',
  'Epistemologia',
  'Política',
  'Estética',
  'Lógica',
  'Ontologia',
  'Dialética',
  'Consciência',
  'Liberdade',
  'Justiça',
  'Verdade',
  'Ser'
];

export default function Timeline() {
  const navigate = useNavigate();
  const [selectedEra, setSelectedEra] = useState('all');
  const [selectedSchool, setSelectedSchool] = useState('Todos');
  const [selectedConcept, setSelectedConcept] = useState('Todos');
  const [timelineData, setTimelineData] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [hoveredPhilosopher, setHoveredPhilosopher] = useState(null);

  useEffect(() => {
    if (selectedEra !== 'all') {
      generateTimeline();
    }
  }, [selectedEra]);

  const generateTimeline = async () => {
    setIsGenerating(true);
    setTimelineData(null);

    try {
      let eraContext = '';
      if (selectedEra === 'ancient') {
        eraContext = 'Foco em filósofos gregos e romanos, incluindo pré-socráticos, socráticos, Platão, Aristóteles, estoicos, epicuristas, etc.';
      } else if (selectedEra === 'medieval') {
        eraContext = 'Foco em filosofia medieval, incluindo patrística, escolástica, filosofia islâmica e judaica, Santo Agostinho, São Tomás de Aquino, Averróis, Maimonides, etc.';
      } else if (selectedEra === 'modern') {
        eraContext = 'Foco em racionalismo, empirismo, iluminismo: Descartes, Spinoza, Leibniz, Locke, Hume, Kant, etc.';
      } else if (selectedEra === 'contemporary') {
        eraContext = 'Foco em idealismo alemão, existencialismo, fenomenologia, filosofia analítica, pós-modernismo: Hegel, Marx, Nietzsche, Sartre, Heidegger, Wittgenstein, Foucault, etc.';
      }

      const prompt = `Crie uma timeline interativa e visual em português brasileiro para a história da filosofia${selectedEra !== 'all' ? ` - período: ${selectedEra}` : ''}.

${eraContext}

A timeline deve incluir:
1. 8-12 eventos filosóficos importantes (filósofos, obras, movimentos)
2. Para cada evento:
   - Ano/período específico
   - Título do evento (filósofo + obra ou conceito principal)
   - Descrição breve (2-3 frases sobre importância)
   - Nome do filósofo principal
   - Escola filosófica a que pertence
   - 2-3 conceitos-chave trabalhados
   - 2-3 influências recebidas (filósofos/movimentos anteriores que o influenciaram)
   - 2-3 impactos causados (filósofos/movimentos que ele influenciou)
   - Cor sugerida em hex (para diferenciar períodos/escolas)

3. Meta-informação da timeline:
   - Resumo geral do período (2-3 frases)
   - Principais características filosóficas da época
   - Transições importantes entre movimentos

IMPORTANTE: Inclua as conexões reais de influência entre os filósofos listados para criar uma rede visual de ideias.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            periodSummary: { type: "string" },
            mainCharacteristics: { type: "array", items: { type: "string" } },
            keyTransitions: { type: "array", items: { type: "string" } },
            events: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  year: { type: "string" },
                  title: { type: "string" },
                  description: { type: "string" },
                  philosopher: { type: "string" },
                  philosophicalSchool: { type: "string" },
                  keyConcepts: { type: "array", items: { type: "string" } },
                  influences: { type: "array", items: { type: "string" } },
                  impacts: { type: "array", items: { type: "string" } },
                  color: { type: "string" }
                }
              }
            }
          }
        },
        add_context_from_internet: true
      });

      setTimelineData(response);
    } catch (error) {
      console.error('Erro ao gerar timeline:', error);
      alert('Ocorreu um erro ao gerar a timeline. Tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const navigateToPhilosopher = (philosopherName) => {
    navigate(createPageUrl('Home'), { 
      state: { searchPhilosopher: philosopherName }
    });
  };

  const getFilteredEvents = () => {
    if (!timelineData) return [];
    
    let filtered = timelineData.events;
    
    if (selectedSchool !== 'Todos') {
      filtered = filtered.filter(event => 
        event.philosophicalSchool?.toLowerCase().includes(selectedSchool.toLowerCase()) ||
        selectedSchool.toLowerCase().includes(event.philosophicalSchool?.toLowerCase())
      );
    }
    
    if (selectedConcept !== 'Todos') {
      filtered = filtered.filter(event =>
        event.keyConcepts?.some(concept => 
          concept.toLowerCase().includes(selectedConcept.toLowerCase())
        )
      );
    }
    
    return filtered;
  };

  const filteredEvents = getFilteredEvents();

  // Get unique influences across all events for highlighting
  const getInfluenceConnections = () => {
    if (!timelineData) return [];
    
    const connections = [];
    timelineData.events.forEach(event => {
      event.influences?.forEach(influence => {
        const sourceEvent = timelineData.events.find(e => 
          e.philosopher === influence || e.title.includes(influence)
        );
        if (sourceEvent) {
          connections.push({
            from: influence,
            to: event.philosopher
          });
        }
      });
    });
    return connections;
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
                <Clock className="w-8 h-8 text-white" />
              </div>
              <div className="clay-icon bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3]">
                <Network className="w-8 h-8 text-white" />
              </div>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-4">
              Timeline Filosófica<span className="text-[#D4A5D8]">.</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto font-medium">
              Explore a evolução do pensamento através dos séculos
            </p>
          </div>

          {/* Era Selector */}
          <EraSelector selectedEra={selectedEra} onEraChange={setSelectedEra} />

          {/* Advanced Filters */}
          {timelineData && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8"
            >
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="clay-button px-6 py-3 bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0] text-white rounded-[16px] hover:scale-105 transition-transform font-semibold flex items-center gap-2 mx-auto"
              >
                <Filter className="w-5 h-5" />
                Filtros Avançados
                {(selectedSchool !== 'Todos' || selectedConcept !== 'Todos') && (
                  <span className="bg-white/30 px-2 py-1 rounded-full text-xs">
                    {[selectedSchool !== 'Todos' ? 1 : 0, selectedConcept !== 'Todos' ? 1 : 0].reduce((a, b) => a + b, 0)}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {showFilters && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="clay-card bg-gradient-to-br from-white/60 to-white/40 p-6 mt-4 max-w-5xl mx-auto"
                  >
                    {/* School Filter */}
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Users className="w-5 h-5 text-[#A888B5]" />
                          <h3 className="font-bold text-gray-800">Escola Filosófica</h3>
                        </div>
                        {selectedSchool !== 'Todos' && (
                          <button
                            onClick={() => setSelectedSchool('Todos')}
                            className="text-xs text-gray-600 hover:text-gray-800 flex items-center gap-1"
                          >
                            <X className="w-3 h-3" />
                            Limpar
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {philosophicalSchools.map(school => (
                          <button
                            key={school}
                            onClick={() => setSelectedSchool(school)}
                            className={`clay-pill px-4 py-2 rounded-[12px] text-sm transition-all ${
                              selectedSchool === school
                                ? 'bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white'
                                : 'bg-white/60 text-gray-700 hover:scale-105'
                            }`}
                          >
                            {school}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Concept Filter */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-5 h-5 text-[#A888B5]" />
                          <h3 className="font-bold text-gray-800">Conceito Filosófico</h3>
                        </div>
                        {selectedConcept !== 'Todos' && (
                          <button
                            onClick={() => setSelectedConcept('Todos')}
                            className="text-xs text-gray-600 hover:text-gray-800 flex items-center gap-1"
                          >
                            <X className="w-3 h-3" />
                            Limpar
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {keyConceptsForFilter.map(concept => (
                          <button
                            key={concept}
                            onClick={() => setSelectedConcept(concept)}
                            className={`clay-pill px-4 py-2 rounded-[12px] text-sm transition-all ${
                              selectedConcept === concept
                                ? 'bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white'
                                : 'bg-white/60 text-gray-700 hover:scale-105'
                            }`}
                          >
                            {concept}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Active Filters Summary */}
                    {(selectedSchool !== 'Todos' || selectedConcept !== 'Todos') && (
                      <div className="mt-4 pt-4 border-t border-gray-300">
                        <p className="text-sm text-gray-600">
                          Mostrando <strong>{filteredEvents.length}</strong> de <strong>{timelineData.events.length}</strong> eventos
                        </p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </motion.div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto">
          {selectedEra === 'all' && !timelineData && (
            <div className="text-center py-12">
              <div className="clay-card bg-gradient-to-br from-white/40 to-white/20 p-12 max-w-xl mx-auto">
                <Clock className="w-16 h-16 text-[#A888B5] mx-auto mb-4 opacity-50" />
                <p className="text-gray-600 text-lg">
                  Selecione uma era para começar a explorar a timeline filosófica
                </p>
              </div>
            </div>
          )}

          {isGenerating && <TimelineLoader />}

          {timelineData && !isGenerating && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              {/* Period Summary */}
              <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/30 to-[#A7C7E7]/30 p-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">
                  Visão Geral do Período
                </h2>
                <p className="text-gray-700 leading-relaxed text-center mb-6">
                  {timelineData.periodSummary}
                </p>

                {/* Main Characteristics */}
                {timelineData.mainCharacteristics && timelineData.mainCharacteristics.length > 0 && (
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="clay-card bg-white/50 p-4 rounded-[14px]">
                      <h3 className="font-bold text-gray-800 mb-3 text-sm">Características Principais:</h3>
                      <ul className="space-y-2">
                        {timelineData.mainCharacteristics.map((char, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="clay-bullet bg-[#E0BBE4]"></span>
                            <span className="text-sm text-gray-700">{char}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {timelineData.keyTransitions && timelineData.keyTransitions.length > 0 && (
                      <div className="clay-card bg-white/50 p-4 rounded-[14px]">
                        <h3 className="font-bold text-gray-800 mb-3 text-sm">Transições Importantes:</h3>
                        <ul className="space-y-2">
                          {timelineData.keyTransitions.map((trans, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="clay-bullet bg-[#A7C7E7]"></span>
                              <span className="text-sm text-gray-700">{trans}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Timeline Events */}
              <div className="relative">
                {/* Vertical Line */}
                <div className="absolute left-8 top-0 bottom-0 w-1 bg-gradient-to-b from-[#E0BBE4] via-[#A7C7E7] to-[#B4E7CE] rounded-full opacity-30"></div>

                <div className="space-y-8">
                  {filteredEvents.map((event, idx) => (
                    <TimelineEvent
                      key={idx}
                      event={event}
                      index={idx}
                      onPhilosopherClick={navigateToPhilosopher}
                      isHighlighted={hoveredPhilosopher === event.philosopher}
                      onHover={setHoveredPhilosopher}
                      allEvents={timelineData.events}
                    />
                  ))}
                </div>
              </div>

              {/* No Results Message */}
              {filteredEvents.length === 0 && (
                <div className="clay-card bg-gradient-to-br from-[#FFD1DC]/20 to-[#FFC0CB]/20 p-12 text-center">
                  <Filter className="w-16 h-16 text-[#A888B5] mx-auto mb-4 opacity-50" />
                  <p className="text-gray-700 text-lg font-medium mb-2">
                    Nenhum evento encontrado com estes filtros
                  </p>
                  <p className="text-gray-600 text-sm">
                    Tente ajustar os filtros ou selecione "Todos"
                  </p>
                  <button
                    onClick={() => {
                      setSelectedSchool('Todos');
                      setSelectedConcept('Todos');
                    }}
                    className="clay-button px-6 py-3 bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white rounded-[16px] hover:scale-105 transition-transform font-semibold mt-4"
                  >
                    Limpar Filtros
                  </button>
                </div>
              )}

              {/* Legend */}
              <div className="clay-card bg-gradient-to-br from-white/50 to-white/30 p-6">
                <h3 className="font-bold text-gray-800 mb-4 text-center">Como Usar a Timeline</h3>
                <div className="grid md:grid-cols-3 gap-4 text-sm text-gray-700">
                  <div className="text-center">
                    <Network className="w-6 h-6 text-[#A7C7E7] mx-auto mb-2" />
                    <p className="font-semibold mb-1">Conexões Visuais</p>
                    <p className="text-xs text-gray-600">Veja influências e impactos entre filósofos</p>
                  </div>
                  <div className="text-center">
                    <Users className="w-6 h-6 text-[#E0BBE4] mx-auto mb-2" />
                    <p className="font-semibold mb-1">Clique nos Filósofos</p>
                    <p className="text-xs text-gray-600">Navegue para perfis completos</p>
                  </div>
                  <div className="text-center">
                    <Filter className="w-6 h-6 text-[#B4E7CE] mx-auto mb-2" />
                    <p className="font-semibold mb-1">Use os Filtros</p>
                    <p className="text-xs text-gray-600">Explore por escola ou conceito</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}