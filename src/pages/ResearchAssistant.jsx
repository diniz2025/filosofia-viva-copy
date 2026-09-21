import React, { useState, useRef, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { MessageSquare, ArrowLeft, Sparkles, BookOpen, User, Network, TrendingUp, Send, Loader, Paperclip, Image as ImageIcon, X, Map, Swords, GitCompare, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import PhilosophyMap from '../components/philosophy/PhilosophyMap';
import PhilosophyDebate from '../components/research/PhilosophyDebate';
import PhilosopherComparison from '../components/research/PhilosopherComparison';
import EssayGenerator from '../components/research/EssayGenerator';

const quickQuestions = [
  'Quais são os principais argumentos do imperativo categórico de Kant?',
  'Compare as visões de Platão e Aristóteles sobre justiça',
  'Explique o mito da caverna de Platão',
  'O que é o existencialismo de Sartre?',
  'Qual a diferença entre estoicismo e epicurismo?',
  'O que é a dialética hegeliana?',
  'Explique o conceito de vontade de potência de Nietzsche',
  'Compare racionalismo e empirismo'
];

export default function ResearchAssistant() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('chat');
  const [question, setQuestion] = useState('');
  const [conversationHistory, setConversationHistory] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [showMapForAnswer, setShowMapForAnswer] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (activeTab === 'chat' && conversationHistory.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [conversationHistory.length, isProcessing, activeTab]);

  const handleFileUpload = async (event) => {
    const files = Array.from(event.target.files);
    if (files.length === 0) return;

    setIsUploadingFile(true);
    try {
      const uploadedFiles = [];
      for (const file of files) {
        const result = await base44.integrations.Core.UploadPublicFile({ file });
        uploadedFiles.push({
          name: file.name,
          url: result.file_url,
          type: file.type
        });
      }
      setAttachedFiles(prev => [...prev, ...uploadedFiles]);
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
      alert('Erro ao fazer upload do arquivo');
    } finally {
      setIsUploadingFile(false);
    }
  };

  const removeAttachedFile = (index) => {
    setAttachedFiles(attachedFiles.filter((_, i) => i !== index));
  };

  const handleAskQuestion = async (questionText) => {
    const userQuestion = questionText || question;
    if (!userQuestion.trim()) return;

    const currentFiles = [...attachedFiles];
    const qId = `q-${Date.now()}`;
    const newHistory = [...conversationHistory, {
      id: qId,
      type: 'question',
      content: userQuestion,
      files: currentFiles,
      timestamp: new Date().toISOString()
    }];
    setConversationHistory(newHistory);
    setQuestion('');
    setAttachedFiles([]);
    setIsProcessing(true);

    try {
      const contextPrompt = newHistory
        .slice(-4)
        .map(item => item.type === 'question' ? `Usuário: ${item.content}` : `Assistente: ${item.content?.answer || ''}`)
        .join('\n');

      const prompt = `Você é um assistente de pesquisa especializado em filosofia. Responda em português brasileiro de forma clara, concisa e academicamente rigorosa.

${contextPrompt ? `Contexto da conversa:\n${contextPrompt}\n\n` : ''}Pergunta atual: ${userQuestion}

Forneça uma resposta estruturada que inclua:

1. **Resposta Principal** (2-4 parágrafos): Explique o conceito ou responda à pergunta de forma clara e acessível, mas mantendo rigor filosófico.

2. **Filósofos Relacionados** (2-4): Liste filósofos relevantes ao tópico, com uma breve explicação (1 frase) de como cada um se relaciona à questão.

3. **Conceitos-Chave** (3-5): Identifique conceitos filosóficos centrais relacionados ao tema.

4. **Obras Recomendadas** (2-3): Sugira obras filosóficas primárias e/ou secundárias para aprofundamento, incluindo autor e título.

5. **Tópicos Relacionados** (3-4): Sugira questões ou tópicos relacionados que o usuário poderia explorar em seguida.

6. **Contexto Histórico** (opcional, 1-2 frases): Se relevante, forneça contexto histórico-filosófico.

Seja preciso, cite autores quando apropriado, e mantenha um tom educacional mas acessível.

${currentFiles.length > 0 ? '\n\nO usuário anexou arquivos para contexto adicional. Analise as imagens/documentos e relacione com a pergunta.' : ''}`;

      const llmParams = {
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            answer: { type: "string" },
            relatedPhilosophers: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  relevance: { type: "string" }
                }
              }
            },
            keyConcepts: { type: "array", items: { type: "string" } },
            recommendedWorks: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  author: { type: "string" },
                  title: { type: "string" },
                  type: { type: "string" }
                }
              }
            },
            relatedTopics: { type: "array", items: { type: "string" } },
            historicalContext: { type: "string" },
            suggestedImage: { type: "string" }
          }
        },
        add_context_from_internet: true
      };

      if (currentFiles.length > 0) {
        llmParams.file_urls = currentFiles.map(f => f.url);
      }

      const response = await base44.integrations.Core.InvokeLLM(llmParams);
      const answerId = `ans-${Date.now()}`;
      const hasConcepts = response.keyConcepts && response.keyConcepts.length > 0;

      // Immediately display response to user (no lag waiting for image generation)
      setConversationHistory(prev => [...prev, {
        id: answerId,
        type: 'answer',
        content: response,
        image: null,
        isGeneratingImage: hasConcepts,
        timestamp: new Date().toISOString()
      }]);
      setIsProcessing(false);

      // Generate illustrative concept image in the background
      if (hasConcepts) {
        (async () => {
          try {
            const imagePrompt = `Create a beautiful, artistic visualization representing ${response.keyConcepts[0]} in philosophy. Style: abstract, philosophical, contemplative, soft colors, symbolic imagery.`;
            const imageResult = await base44.integrations.Core.GenerateImage({
              prompt: imagePrompt
            });
            if (imageResult?.url) {
              setConversationHistory(prev =>
                prev.map(item =>
                  item.id === answerId ? { ...item, image: imageResult.url, isGeneratingImage: false } : item
                )
              );
            } else {
              setConversationHistory(prev =>
                prev.map(item =>
                  item.id === answerId ? { ...item, isGeneratingImage: false } : item
                )
              );
            }
          } catch (err) {
            console.log('Background image generation failed:', err);
            setConversationHistory(prev =>
              prev.map(item =>
                item.id === answerId ? { ...item, isGeneratingImage: false } : item
              )
            );
          }
        })();
      }

      // Track user interest safely
      try {
        await base44.entities.UserInterest.create({
          interaction_type: 'concept_view',
          context: `Research question: ${userQuestion.substring(0, 100)}`
        });
      } catch (error) {
        // Safe for unauthenticated guests
      }

    } catch (error) {
      console.error('Erro ao processar pergunta:', error);
      setConversationHistory(prev => [...prev, {
        id: `err-${Date.now()}`,
        type: 'error',
        content: 'Desculpe, ocorreu um erro ao processar sua pergunta. Por favor, tente novamente.',
        timestamp: new Date().toISOString()
      }]);
      setIsProcessing(false);
    }
  };

  const handleQuickQuestion = (q) => {
    setQuestion(q);
    handleAskQuestion(q);
  };

  const navigateToPhilosopher = (philosopherName) => {
    navigate(createPageUrl('Home'), { 
      state: { searchPhilosopher: philosopherName }
    });
  };

  const navigateToConcepts = (concept) => {
    navigate(createPageUrl('Concepts'), {
      state: { searchConcept: concept }
    });
  };

  const handleMapNodeClick = (node, answerIdx) => {
    if (node.type === 'philosopher' || node.type === 'influence' || node.type === 'impact') {
      navigateToPhilosopher(node.label);
    } else if (node.type === 'concept') {
      navigateToConcepts(node.label);
    }
  };

  const buildMapData = (answerContent) => {
    return {
      name: answerContent.relatedPhilosophers?.[0]?.name || 'Conceito Central',
      keyInfluences: answerContent.relatedPhilosophers?.slice(0, 3).map(p => ({
        name: p.name,
        description: p.relevance
      })) || [],
      impactOnLaterThought: answerContent.relatedTopics?.slice(0, 3).map(t => ({
        name: t.split(' ')[0],
        description: t
      })) || [],
      keyConcepts: answerContent.keyConcepts || []
    };
  };

  const clearHistory = () => {
    setConversationHistory([]);
    setQuestion('');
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
          className="max-w-5xl mx-auto mb-12"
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
                <MessageSquare className="w-8 h-8 text-white" />
              </div>
              <div className="clay-icon bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3]">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-4">
              Assistente de Pesquisa<span className="text-[#D4A5D8]">.</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto font-medium">
              Pesquise, debata, compare e escreva sobre filosofia com IA
            </p>
          </div>

          {/* Tab Navigation */}
          <div className="flex flex-wrap justify-center gap-3">
            {[
              { id: 'chat', label: 'Perguntas & Respostas', icon: MessageSquare },
              { id: 'debate', label: 'Debate de Correntes', icon: Swords },
              { id: 'compare', label: 'Comparar Filósofos', icon: GitCompare },
              { id: 'essay', label: 'Gerar Ensaio', icon: FileText },
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`clay-pill px-5 py-3 rounded-[16px] font-semibold transition-all flex items-center gap-2 ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white'
                      : 'bg-white/60 text-gray-700 hover:scale-105'
                  }`}>
                  <Icon className="w-4 h-4" />{tab.label}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="max-w-5xl mx-auto">
          {/* Non-chat tabs */}
          {activeTab === 'debate' && <PhilosophyDebate />}
          {activeTab === 'compare' && <PhilosopherComparison />}
          {activeTab === 'essay' && <EssayGenerator />}

        {/* Chat tab - quick questions */}
          {activeTab === 'chat' && conversationHistory.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <div className="clay-card bg-gradient-to-br from-white/60 to-white/40 p-6">
                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#A888B5]" />
                  Perguntas Sugeridas
                </h3>
                <div className="grid md:grid-cols-2 gap-3">
                  {quickQuestions.map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleQuickQuestion(q)}
                      className="clay-card bg-white/60 p-4 rounded-[14px] text-left hover:scale-[1.02] transition-all group"
                    >
                      <p className="text-sm text-gray-700 group-hover:text-gray-900">
                        {q}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Conversation History - only for chat tab */}
          <div className={activeTab !== 'chat' ? 'hidden' : 'space-y-6 mb-8 pb-52'}>
            <AnimatePresence>
              {conversationHistory.map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  {item.type === 'question' && (
                    <div className="flex justify-end">
                      <div className="clay-card bg-gradient-to-br from-[#A7C7E7]/40 to-[#89CFF0]/40 p-4 max-w-2xl rounded-[18px]">
                        <p className="text-gray-800 font-medium">{item.content}</p>
                        {item.files && item.files.length > 0 && (
                          <div className="mt-3 space-y-2">
                            {item.files.map((file, fIdx) => (
                              <div key={fIdx}>
                                {file.type?.startsWith('image/') ? (
                                  <img 
                                    src={file.url} 
                                    alt={file.name}
                                    className="max-w-full rounded-[12px] border-2 border-white/50"
                                  />
                                ) : (
                                  <div className="clay-card bg-white/40 p-2 rounded-[10px] text-xs flex items-center gap-2">
                                    <Paperclip className="w-3 h-3" />
                                    {file.name}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {item.type === 'answer' && (
                    <div className="clay-card bg-gradient-to-br from-white/60 to-white/40 p-6 rounded-[20px]">
                      {/* Action Buttons */}
                      <div className="flex justify-end gap-2 mb-4">
                        <button
                          onClick={() => setShowMapForAnswer(showMapForAnswer === idx ? null : idx)}
                          className={`clay-button px-4 py-2 rounded-[12px] text-sm font-semibold transition-all flex items-center gap-2 ${
                            showMapForAnswer === idx
                              ? 'bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white'
                              : 'bg-white/60 text-gray-700 hover:scale-105'
                          }`}
                        >
                          <Map className="w-4 h-4" />
                          {showMapForAnswer === idx ? 'Ocultar' : 'Ver'} Mapa
                        </button>
                      </div>

                      {/* Interactive Map */}
                      <AnimatePresence>
                        {showMapForAnswer === idx && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mb-6"
                          >
                            <PhilosophyMap
                              centralNode={buildMapData(item.content)}
                              nodeType="concept"
                              onNodeClick={(node) => handleMapNodeClick(node, idx)}
                              generatedImage={item.image}
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Generated Image or Background Image Loader */}
                      {item.image && !showMapForAnswer && (
                        <div className="mb-6">
                          <img 
                            src={item.image} 
                            alt="Visualização do conceito"
                            className="w-full max-h-[420px] object-cover rounded-[16px] clay-card"
                          />
                        </div>
                      )}
                      {item.isGeneratingImage && !item.image && !showMapForAnswer && (
                        <div className="mb-6 clay-card bg-gradient-to-br from-[#E0BBE4]/20 to-[#B4E7CE]/20 p-4 rounded-[16px] flex items-center gap-3">
                          <Loader className="w-4 h-4 text-[#A888B5] animate-spin" />
                          <p className="text-xs text-gray-600 font-medium">Gerando ilustração conceitual em segundo plano...</p>
                        </div>
                      )}

                      {/* Main Answer */}
                      <div className="mb-6">
                        <div className="flex items-center gap-2 mb-3">
                          <div className="clay-icon-small bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3]">
                            <Sparkles className="w-4 h-4 text-white" />
                          </div>
                          <h3 className="font-bold text-gray-800">Resposta</h3>
                        </div>
                        <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                          {item.content.answer}
                        </p>
                      </div>

                      {/* Historical Context */}
                      {item.content.historicalContext && (
                        <div className="clay-card bg-gradient-to-br from-[#FFD1DC]/20 to-[#FFC0CB]/20 p-4 rounded-[14px] mb-6">
                          <h4 className="font-bold text-gray-800 text-sm mb-2 flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-[#FFD1DC]" />
                            Contexto Histórico
                          </h4>
                          <p className="text-sm text-gray-700">{item.content.historicalContext}</p>
                        </div>
                      )}

                      {/* Related Philosophers */}
                      {item.content.relatedPhilosophers && item.content.relatedPhilosophers.length > 0 && (
                        <div className="mb-6">
                          <h4 className="font-bold text-gray-800 text-sm mb-3 flex items-center gap-2">
                            <User className="w-4 h-4 text-[#E0BBE4]" />
                            Filósofos Relacionados
                          </h4>
                          <div className="grid md:grid-cols-2 gap-3">
                            {item.content.relatedPhilosophers.map((phil, pIdx) => (
                              <button
                                key={pIdx}
                                onClick={() => navigateToPhilosopher(phil.name)}
                                className="clay-card bg-gradient-to-br from-[#E0BBE4]/20 to-[#D4A5D8]/20 p-3 rounded-[12px] text-left hover:scale-[1.02] transition-all group"
                              >
                                <p className="font-bold text-gray-800 text-sm mb-1 group-hover:text-[#A888B5]">
                                  {phil.name}
                                </p>
                                <p className="text-xs text-gray-600">{phil.relevance}</p>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Key Concepts */}
                      {item.content.keyConcepts && item.content.keyConcepts.length > 0 && (
                        <div className="mb-6">
                          <h4 className="font-bold text-gray-800 text-sm mb-3 flex items-center gap-2">
                            <Network className="w-4 h-4 text-[#A7C7E7]" />
                            Conceitos-Chave
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {item.content.keyConcepts.map((concept, cIdx) => (
                              <button
                                key={cIdx}
                                onClick={() => navigateToConcepts(concept)}
                                className="clay-tag px-4 py-2 bg-gradient-to-r from-[#A7C7E7]/30 to-[#89CFF0]/30 rounded-[10px] text-sm hover:scale-105 transition-all"
                              >
                                {concept}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Recommended Works */}
                      {item.content.recommendedWorks && item.content.recommendedWorks.length > 0 && (
                        <div className="mb-6">
                          <h4 className="font-bold text-gray-800 text-sm mb-3 flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-[#B4E7CE]" />
                            Obras Recomendadas
                          </h4>
                          <div className="space-y-2">
                            {item.content.recommendedWorks.map((work, wIdx) => (
                              <div
                                key={wIdx}
                                className="clay-card bg-white/50 p-3 rounded-[12px] flex items-start gap-3"
                              >
                                <div className="clay-bullet bg-[#B4E7CE] mt-1.5"></div>
                                <div>
                                  <p className="text-sm font-semibold text-gray-800">
                                    {work.title}
                                  </p>
                                  <p className="text-xs text-gray-600">
                                    {work.author} {work.type && `• ${work.type}`}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Related Topics */}
                      {item.content.relatedTopics && item.content.relatedTopics.length > 0 && (
                        <div>
                          <h4 className="font-bold text-gray-800 text-sm mb-3">
                            Continue Explorando
                          </h4>
                          <div className="grid gap-2">
                            {item.content.relatedTopics.map((topic, tIdx) => (
                              <button
                                key={tIdx}
                                onClick={() => handleQuickQuestion(topic)}
                                className="clay-card bg-gradient-to-r from-[#FFD1DC]/20 to-[#E0BBE4]/20 p-3 rounded-[12px] text-left text-sm text-gray-700 hover:scale-[1.01] transition-all hover:text-gray-900"
                              >
                                → {topic}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {item.type === 'error' && (
                    <div className="clay-card bg-gradient-to-br from-red-100 to-red-50 p-4 rounded-[14px]">
                      <p className="text-red-700 text-sm">{item.content}</p>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Loading State */}
            {isProcessing && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-start"
              >
                <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/20 to-[#D4A5D8]/20 p-6 rounded-[20px]">
                  <div className="flex items-center gap-3">
                    <Loader className="w-5 h-5 text-[#A888B5] animate-spin" />
                    <p className="text-gray-700">Pesquisando e elaborando resposta com rigor acadêmico...</p>
                  </div>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area - Fixed at bottom - only for chat */}
          {activeTab !== 'chat' ? null : <div className="h-44" />}
          <div className={`fixed bottom-0 left-0 right-0 z-30 bg-gradient-to-t from-[#F5F0F6] via-[#F5F0F6]/95 to-transparent pt-6 pb-6 px-6 ${activeTab !== 'chat' ? 'hidden' : ''}`}>
            <div className="max-w-5xl mx-auto">
              {conversationHistory.length > 0 && (
                <div className="flex justify-center mb-4">
                  <button
                    onClick={clearHistory}
                    className="clay-pill px-4 py-2 bg-white/60 text-gray-700 rounded-[12px] hover:scale-105 transition-all text-sm"
                  >
                    Nova Conversa
                  </button>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAskQuestion();
                }}
                className="clay-card bg-gradient-to-br from-white/80 to-white/60 p-4 backdrop-blur-sm"
              >
                {/* Attached Files Preview */}
                {attachedFiles.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {attachedFiles.map((file, idx) => (
                      <div key={idx} className="clay-card bg-white/60 p-2 rounded-[10px] flex items-center gap-2 text-sm">
                        {file.type?.startsWith('image/') ? (
                          <>
                            <img src={file.url} alt={file.name} className="w-8 h-8 object-cover rounded-[6px]" />
                            <span className="text-gray-700 text-xs">{file.name}</span>
                          </>
                        ) : (
                          <>
                            <Paperclip className="w-4 h-4 text-gray-600" />
                            <span className="text-gray-700 text-xs">{file.name}</span>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => removeAttachedFile(idx)}
                          className="text-gray-400 hover:text-red-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex gap-3">
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Faça sua pergunta sobre filosofia..."
                    disabled={isProcessing}
                    className="flex-1 clay-inset bg-white/60 px-6 py-4 rounded-[16px] text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#E0BBE4]/50 disabled:opacity-50"
                  />
                  
                  {/* File Upload Button */}
                  <label className="clay-button px-4 py-4 bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0] text-white rounded-[16px] hover:scale-105 transition-transform cursor-pointer flex items-center gap-2">
                    <input
                      type="file"
                      multiple
                      accept="image/*,.pdf,.txt"
                      onChange={handleFileUpload}
                      disabled={isProcessing || isUploadingFile}
                      className="hidden"
                    />
                    {isUploadingFile ? (
                      <Loader className="w-5 h-5 animate-spin" />
                    ) : (
                      <Paperclip className="w-5 h-5" />
                    )}
                  </label>

                  <button
                    type="submit"
                    disabled={isProcessing || !question.trim()}
                    className="clay-button px-6 py-4 bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white rounded-[16px] hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-semibold"
                  >
                    <Send className="w-5 h-5" />
                    Perguntar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}