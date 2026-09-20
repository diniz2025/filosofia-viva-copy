import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Brain, Sparkles, BookOpen, Users, Heart, Wand2, Clock, Swords, Image as ImageIcon, MessageSquare, User, Box } from 'lucide-react';
import { motion } from 'framer-motion';
import SearchBar from '../components/philosophy/SearchBar';
import PhilosopherCard from '../components/philosophy/PhilosopherCard';
import SchoolCard from '../components/philosophy/SchoolCard';
import QuoteCard from '../components/philosophy/QuoteCard';
import QuoteGenerator from '../components/philosophy/QuoteGenerator';
import SavedQuotes from '../components/philosophy/SavedQuotes';
import RelatedContent from '../components/curation/RelatedContent';
import PandoraBox from '../components/pandora/PandoraBox';

export default function Home() {
  const location = useLocation();
  const [philosopherData, setPhilosopherData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeSection, setActiveSection] = useState('busca');
  const [refreshKey, setRefreshKey] = useState(0);

  // Handle navigation from timeline page
  useEffect(() => {
    if (location.state?.searchPhilosopher) {
      searchPhilosopher(location.state.searchPhilosopher);
      setActiveSection('resultados');
      // Clear the state
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const searchPhilosopher = async (name) => {
    setIsLoading(true);
    setPhilosopherData(null);

    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `Forneça informações detalhadas e estruturadas sobre o filósofo ${name} em português brasileiro.
        
        Inclua:
        1. Nome completo
        2. Período em que viveu (ex: "470-399 a.C.")
        3. Biografia concisa (2-3 parágrafos sobre sua vida e contexto histórico)
        4. Principais ideias filosóficas (2-3 parágrafos detalhados)
        5. Resumo executivo das ideias (3-4 frases concisas que capturam a essência do pensamento)
        6. Influências-chave: Liste 3-5 filósofos, pensadores ou movimentos que influenciaram este filósofo, com breve explicação de cada influência (1-2 frases)
        7. Impacto no pensamento posterior: Liste 3-5 filósofos ou movimentos que foram influenciados por este pensador, com breve explicação do impacto (1-2 frases)
        8. Lista de 4-5 obras principais
        9. Lista de 3-4 contribuições importantes para a filosofia
        10. Uma citação famosa
        11. 2-3 recursos online para aprender mais (com URLs reais e válidos)`,
        response_json_schema: {
          type: "object",
          properties: {
            name: { type: "string" },
            period: { type: "string" },
            biography: { type: "string" },
            mainIdeas: { type: "string" },
            ideasSummary: { type: "string" },
            keyInfluences: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  description: { type: "string" }
                }
              }
            },
            impactOnLaterThought: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  description: { type: "string" }
                }
              }
            },
            works: { type: "array", items: { type: "string" } },
            contributions: { type: "array", items: { type: "string" } },
            famousQuote: { type: "string" },
            resources: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  url: { type: "string" }
                }
              }
            }
          }
        },
        add_context_from_internet: true
      });

      // Track user interest
      try {
        await base44.entities.UserInterest.create({
          philosopher_name: name,
          interaction_type: 'philosopher_view',
          context: response.period // or any other relevant context from the response
        });
      } catch (error) {
        console.log('Could not track interest:', error);
      }

      setPhilosopherData(response);
      setActiveSection('resultados');
    } catch (error) {
      console.error('Erro ao buscar filósofo:', error);
      alert('Ocorreu um erro ao buscar informações. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuoteSaved = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleRelatedContentSelect = (type, name) => {
    if (type === 'philosopher') {
      searchPhilosopher(name);
    }
  };

  const handlePhilosopherSelect = (name) => {
    searchPhilosopher(name);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5EFE6] via-[#E5D4C1] to-[#D9C4A8] relative overflow-hidden">
      {/* Elementos decorativos de fundo */}
      <div className="fixed top-20 left-10 w-64 h-64 bg-[#D97638]/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="fixed bottom-20 right-10 w-80 h-80 bg-[#8B956D]/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#4A7C7E]/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>

      <div className="relative z-10">
        {/* Header */}
        <header className="pt-20 pb-16 px-6">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className="flex items-center justify-center gap-4 mb-6">
              <div className="clay-icon bg-gradient-to-br from-[#D97638] to-[#C85A3A]">
                <Brain className="w-8 h-8 text-white" />
              </div>
              <div className="clay-icon bg-gradient-to-br from-[#8B956D] to-[#7A9B7F]">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
            </div>

            <h1 className="text-6xl md:text-7xl font-bold text-gray-800 mb-4 tracking-tight">
              Filosofia<span className="text-[#C85A3A]">.</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto font-medium">
              Explore o pensamento humano através dos séculos
            </p>
          </motion.div>

          {/* Navigation Pills */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap justify-center gap-3 mb-12"
          >
            <button
              onClick={() => setActiveSection('busca')}
              className={`clay-pill px-5 py-3 rounded-[20px] font-semibold transition-all ${
                activeSection === 'busca'
                  ? 'bg-gradient-to-br from-[#D97638] to-[#C85A3A] text-white'
                  : 'bg-white/60 text-gray-700'
              }`}
            >
              <Brain className="w-5 h-5 inline mr-2" />
              Buscar
            </button>
            <Link to={createPageUrl('ResearchAssistant')} className="clay-pill px-5 py-3 rounded-[20px] font-semibold transition-all bg-white/60 text-gray-700 hover:scale-105 inline-flex items-center">
              <MessageSquare className="w-5 h-5 mr-2" />
              Assistente IA
            </Link>
            <Link to={createPageUrl('Concepts')} className="clay-pill px-5 py-3 rounded-[20px] font-semibold transition-all bg-white/60 text-gray-700 hover:scale-105 inline-flex items-center">
              <ImageIcon className="w-5 h-5 mr-2" />
              Conceitos
            </Link>
            <Link to={createPageUrl('Timeline')} className="clay-pill px-5 py-3 rounded-[20px] font-semibold transition-all bg-white/60 text-gray-700 hover:scale-105 inline-flex items-center">
              <Clock className="w-5 h-5 mr-2" />
              Timeline
            </Link>
            <Link to={createPageUrl('Debate')} className="clay-pill px-5 py-3 rounded-[20px] font-semibold transition-all bg-white/60 text-gray-700 hover:scale-105 inline-flex items-center">
              <Swords className="w-5 h-5 mr-2" />
              Debate
            </Link>
            <Link to={createPageUrl('Curation')} className="clay-pill px-5 py-3 rounded-[20px] font-semibold transition-all bg-white/60 text-gray-700 hover:scale-105 inline-flex items-center">
              <Sparkles className="w-5 h-5 mr-2" />
              IA Curadoria
            </Link>
            <Link to={createPageUrl('Profile')} className="clay-pill px-5 py-3 rounded-[20px] font-semibold transition-all bg-white/60 text-gray-700 hover:scale-105 inline-flex items-center">
              <User className="w-5 h-5 mr-2" />
              Perfil
            </Link>
            <button
              onClick={() => setActiveSection('pandora')}
              className={`clay-pill px-5 py-3 rounded-[20px] font-semibold transition-all ${
                activeSection === 'pandora'
                  ? 'bg-gradient-to-br from-[#D9A441] to-[#C85A3A] text-white'
                  : 'bg-white/60 text-gray-700'
              }`}
            >
              <Box className="w-5 h-5 inline mr-2" />
              Caixa de Pandora
            </button>
            <button
              onClick={() => setActiveSection('gerador')}
              className={`clay-pill px-5 py-3 rounded-[20px] font-semibold transition-all ${
                activeSection === 'gerador'
                  ? 'bg-gradient-to-br from-[#8B956D] to-[#7A9B7F] text-white'
                  : 'bg-white/60 text-gray-700'
              }`}
            >
              <Wand2 className="w-5 h-5 inline mr-2" />
              Gerar Citações
            </button>
            <button
              onClick={() => setActiveSection('salvas')}
              className={`clay-pill px-5 py-3 rounded-[20px] font-semibold transition-all ${
                activeSection === 'salvas'
                  ? 'bg-gradient-to-br from-[#D97373] to-[#E39477] text-white'
                  : 'bg-white/60 text-gray-700'
              }`}
            >
              <Heart className="w-5 h-5 inline mr-2" />
              Salvas
            </button>
            <button
              onClick={() => setActiveSection('escolas')}
              className={`clay-pill px-5 py-3 rounded-[20px] font-semibold transition-all ${
                activeSection === 'escolas'
                  ? 'bg-gradient-to-br from-[#4A7C7E] to-[#5B7C99] text-white'
                  : 'bg-white/60 text-gray-700'
              }`}
            >
              <Users className="w-5 h-5 inline mr-2" />
              Escolas
            </button>
            <button
              onClick={() => setActiveSection('citacoes')}
              className={`clay-pill px-5 py-3 rounded-[20px] font-semibold transition-all ${
                activeSection === 'citacoes'
                  ? 'bg-gradient-to-br from-[#D9A441] to-[#8B6F47] text-white'
                  : 'bg-white/60 text-gray-700'
              }`}
            >
              <BookOpen className="w-5 h-5 inline mr-2" />
              Inspiração
            </button>
          </motion.div>
        </header>

        {/* Main Content */}
        <main className="px-6 pb-20 max-w-7xl mx-auto">
          {activeSection === 'busca' && (
            <motion.div
              key="busca"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              <SearchBar onSearch={searchPhilosopher} isLoading={isLoading} />
              
              {!philosopherData && !isLoading && (
                <div className="text-center py-12">
                  <div className="clay-card bg-gradient-to-br from-white/40 to-white/20 p-12 max-w-xl mx-auto">
                    <Brain className="w-16 h-16 text-[#8B6F47] mx-auto mb-4 opacity-50" />
                    <p className="text-gray-600 text-lg">
                      Digite o nome de um filósofo para começar sua jornada de descoberta
                    </p>
                  </div>
                </div>
              )}

              {isLoading && (
                <div className="text-center py-12">
                  <div className="clay-card bg-gradient-to-br from-[#D97638]/20 to-[#4A7C7E]/20 p-12 max-w-xl mx-auto">
                    <div className="clay-loader mx-auto mb-4"></div>
                    <p className="text-gray-700 text-lg">Buscando sabedoria...</p>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeSection === 'resultados' && philosopherData && (
            <motion.div
              key="resultados"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              <PhilosopherCard 
                data={philosopherData}
                onPhilosopherSelect={handlePhilosopherSelect}
              />
              <RelatedContent 
                philosopherName={philosopherData.name} 
                onSelect={handleRelatedContentSelect}
              />
            </motion.div>
          )}

          {activeSection === 'gerador' && (
            <motion.div
              key="gerador"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="mb-8 text-center">
                <h2 className="text-4xl font-bold text-gray-800 mb-3">Gerador de Citações</h2>
                <p className="text-gray-600 text-lg">Crie citações filosóficas únicas com IA</p>
              </div>
              <div className="max-w-4xl mx-auto">
                <QuoteGenerator onQuoteSaved={handleQuoteSaved} />
              </div>
            </motion.div>
          )}

          {activeSection === 'salvas' && (
            <motion.div
              key="salvas"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="mb-8 text-center">
                <h2 className="text-4xl font-bold text-gray-800 mb-3">Suas Citações</h2>
                <p className="text-gray-600 text-lg">Gerencie suas citações salvas e favoritas</p>
              </div>
              <SavedQuotes key={refreshKey} />
            </motion.div>
          )}

          {activeSection === 'escolas' && (
            <motion.div
              key="escolas"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="mb-8 text-center">
                <h2 className="text-4xl font-bold text-gray-800 mb-3">Correntes Filosóficas</h2>
                <p className="text-gray-600 text-lg">Explore as principais escolas de pensamento</p>
              </div>
              <SchoolCard onSelect={searchPhilosopher} />
            </motion.div>
          )}

          {activeSection === 'citacoes' && (
            <motion.div
              key="citacoes"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="mb-8 text-center">
                <h2 className="text-4xl font-bold text-gray-800 mb-3">Citações Inspiradoras</h2>
                <p className="text-gray-600 text-lg">Sabedoria atemporal dos grandes pensadores</p>
              </div>
              <QuoteCard />
            </motion.div>
          )}

          {activeSection === 'pandora' && (
            <motion.div
              key="pandora"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <PandoraBox />
            </motion.div>
          )}
        </main>

        {/* Footer */}
        <footer className="py-12 px-6 text-center">
          <div className="clay-card bg-white/40 p-8 max-w-2xl mx-auto">
            <p className="text-gray-600">
              Desenvolvido com <span className="text-[#C85A3A]">♡</span> para amantes da filosofia
            </p>
            <p className="text-sm text-gray-500 mt-2">Powered by IA</p>

            <div className="mt-6 pt-6 border-t border-gray-300">
              <p className="text-xs text-gray-600 font-semibold mb-3">
                © {new Date().getFullYear()} Filosofia App. Todos os direitos reservados.
              </p>
              <p className="text-xs text-gray-500 mb-3">
                Protegido por direitos autorais e em conformidade com a LGPD (Lei nº 13.709/2018)
              </p>
              <Link to={createPageUrl('Privacy')}>
                <button className="clay-pill px-4 py-2 bg-white/60 text-gray-700 rounded-[12px] hover:scale-105 transition-all text-xs">
                  Privacidade, Termos & LGPD
                </button>
              </Link>
            </div>
          </div>
        </footer>
      </div>

      {/* Estilos Claymorphism */}
      <style>{`
        .clay-card {
          border-radius: 24px;
          box-shadow: 
            8px 8px 16px rgba(163, 136, 181, 0.15),
            -8px -8px 16px rgba(255, 255, 255, 0.7),
            inset 2px 2px 4px rgba(255, 255, 255, 0.3);
          transition: all 0.3s ease;
        }

        .clay-card:hover {
          box-shadow: 
            12px 12px 24px rgba(163, 136, 181, 0.2),
            -12px -12px 24px rgba(255, 255, 255, 0.8),
            inset 2px 2px 4px rgba(255, 255, 255, 0.3);
        }

        .clay-button {
          box-shadow: 
            4px 4px 8px rgba(163, 136, 181, 0.25),
            -4px -4px 8px rgba(255, 255, 255, 0.9),
            inset 1px 1px 2px rgba(255, 255, 255, 0.5);
        }

        .clay-button:active {
          box-shadow: 
            inset 4px 4px 8px rgba(163, 136, 181, 0.2),
            inset -2px -2px 4px rgba(255, 255, 255, 0.5);
        }

        .clay-inset {
          box-shadow: 
            inset 4px 4px 8px rgba(163, 136, 181, 0.1),
            inset -4px -4px 8px rgba(255, 255, 255, 0.8);
        }

        .clay-icon {
          width: 60px;
          height: 60px;
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 
            6px 6px 12px rgba(163, 136, 181, 0.2),
            -6px -6px 12px rgba(255, 255, 255, 0.9),
            inset 1px 1px 2px rgba(255, 255, 255, 0.4);
          transition: transform 0.3s ease;
        }

        .clay-icon:hover {
          transform: scale(1.05);
        }

        .clay-icon-small {
          width: 40px;
          height: 40px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 
            4px 4px 8px rgba(163, 136, 181, 0.2),
            -4px -4px 8px rgba(255, 255, 255, 0.9),
            inset 1px 1px 2px rgba(255, 255, 255, 0.4);
        }

        .clay-pill {
          box-shadow: 
            4px 4px 8px rgba(163, 136, 181, 0.15),
            -4px -4px 8px rgba(255, 255, 255, 0.8);
        }

        .clay-pill:hover {
          transform: scale(1.05);
        }

        .clay-bullet {
          width: 8px;
          height: 8px;
          border-radius: 4px;
          display: inline-block;
          margin-top: 8px;
          box-shadow: 
            2px 2px 4px rgba(163, 136, 181, 0.3),
            -1px -1px 2px rgba(255, 255, 255, 0.9);
        }

        .clay-tag {
          box-shadow: 
            2px 2px 4px rgba(163, 136, 181, 0.2),
            -2px -2px 4px rgba(255, 255, 255, 0.8);
        }

        .clay-link {
          box-shadow: 
            3px 3px 6px rgba(163, 136, 181, 0.15),
            -3px -3px 6px rgba(255, 255, 255, 0.7);
        }

        .clay-loader {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          background: conic-gradient(from 0deg, #E0BBE4, #B4E7CE, #A7C7E7, #FFD1DC, #E0BBE4);
          animation: rotate 1.5s linear infinite;
          box-shadow: 
            4px 4px 8px rgba(163, 136, 181, 0.3),
            -4px -4px 8px rgba(255, 255, 255, 0.9);
        }

        @keyframes rotate {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}