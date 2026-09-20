import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Map, BookOpen, CheckCircle, Save, PlayCircle, Plus, X, Star, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const interestAreas = [
  'Ética e Moral',
  'Metafísica e Ontologia',
  'Epistemologia',
  'Filosofia Política',
  'Estética',
  'Lógica e Filosofia da Linguagem',
  'Filosofia da Mente',
  'Existencialismo',
  'Estoicismo',
  'Filosofia Oriental'
];

const difficultyLevels = [
  { id: 'iniciante', name: 'Iniciante', description: 'Para quem está começando' },
  { id: 'intermediário', name: 'Intermediário', description: 'Com algum conhecimento prévio' },
  { id: 'avançado', name: 'Avançado', description: 'Para estudo aprofundado' }
];

const understandingLevels = [
  { id: 1, name: 'Nunca ouvi falar', icon: '❓' },
  { id: 2, name: 'Já ouvi falar, mas não entendo', icon: '🤔' },
  { id: 3, name: 'Entendo o básico', icon: '📖' },
  { id: 4, name: 'Boa compreensão', icon: '💡' },
  { id: 5, name: 'Domínio completo', icon: '⭐' }
];

export default function LearningPathGenerator({ onPathSaved }) {
  const [selectedArea, setSelectedArea] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('iniciante');
  const [focusItems, setFocusItems] = useState([]);
  const [currentFocusInput, setCurrentFocusInput] = useState('');
  const [showKnowledgeAssessment, setShowKnowledgeAssessment] = useState(false);
  const [knowledgeAssessment, setKnowledgeAssessment] = useState([]);
  const [currentAssessmentInput, setCurrentAssessmentInput] = useState('');
  const [learningPath, setLearningPath] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const addFocusItem = () => {
    if (currentFocusInput.trim() && focusItems.length < 5) {
      setFocusItems([...focusItems, currentFocusInput.trim()]);
      setCurrentFocusInput('');
    }
  };

  const removeFocusItem = (index) => {
    setFocusItems(focusItems.filter((_, i) => i !== index));
  };

  const addKnowledgeItem = () => {
    if (currentAssessmentInput.trim() && knowledgeAssessment.length < 8) {
      setKnowledgeAssessment([...knowledgeAssessment, {
        topic: currentAssessmentInput.trim(),
        level: 3
      }]);
      setCurrentAssessmentInput('');
    }
  };

  const removeKnowledgeItem = (index) => {
    setKnowledgeAssessment(knowledgeAssessment.filter((_, i) => i !== index));
  };

  const updateKnowledgeLevel = (index, level) => {
    const updated = [...knowledgeAssessment];
    updated[index].level = level;
    setKnowledgeAssessment(updated);
  };

  const generateLearningPath = async () => {
    if (!selectedArea) {
      alert('Selecione uma área de interesse');
      return;
    }

    setIsGenerating(true);
    setLearningPath(null);

    try {
      let prompt = `Crie um caminho de aprendizado personalizado em filosofia em português brasileiro para:
Área de interesse: ${selectedArea}
Nível base sugerido: ${selectedLevel}`;

      if (focusItems.length > 0) {
        prompt += `\nFoco específico em: ${focusItems.join(', ')}
O caminho deve dar ênfase especial a estes filósofos/conceitos, construindo o aprendizado em torno deles.`;
      }

      // Knowledge Assessment Section
      if (knowledgeAssessment.length > 0) {
        prompt += `\n\nNÍVEL DE CONHECIMENTO ATUAL DO USUÁRIO:`;
        knowledgeAssessment.forEach(item => {
          const levelDesc = understandingLevels.find(l => l.id === item.level)?.name || 'Desconhecido';
          prompt += `\n- ${item.topic}: ${levelDesc} (${item.level}/5)`;
        });

        prompt += `\n\nCom base nesta avaliação:
1. Identifique lacunas no conhecimento e sugira pré-requisitos se necessário
2. Ajuste a dificuldade inicial do caminho para corresponder ao nível real do usuário
3. Evite repetir conceitos que o usuário já domina (nível 4-5)
4. Reforce conceitos parcialmente compreendidos (nível 2-3)
5. Crie uma progressão natural considerando o que o usuário já sabe`;
      }

      prompt += `\n\nO caminho deve incluir:
1. Um título atraente
2. Uma descrição geral (2-3 frases)
3. Nível de dificuldade ajustado (pode ser diferente do nível base se a avaliação indicar)
4. Se houver lacunas significativas no conhecimento: uma seção de "Pré-requisitos Recomendados" com 2-4 tópicos que o usuário deveria estudar primeiro
5. 5-8 passos sequenciais de aprendizado, cada um com:
   - Título do passo
   - Descrição (1-2 frases)
   - Filósofo(s) principal(is) a estudar
   - Conceito(s)-chave
   - Obra recomendada (se aplicável)
   - Duração estimada em minutos
   - Nível de complexidade (1-5)
   - Se o passo revisa ou complementa algo que o usuário já conhece parcialmente

Os passos devem progredir de forma natural, considerando o conhecimento prévio do usuário.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            description: { type: "string" },
            adjustedDifficulty: { type: "string" },
            difficultyReason: { type: "string" },
            estimatedTotalDuration: { type: "string" },
            prerequisites: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  topic: { type: "string" },
                  reason: { type: "string" },
                  estimatedTime: { type: "string" }
                }
              }
            },
            steps: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  stepNumber: { type: "number" },
                  title: { type: "string" },
                  description: { type: "string" },
                  philosophers: { type: "array", items: { type: "string" } },
                  keyConcepts: { type: "array", items: { type: "string" } },
                  recommendedWork: { type: "string" },
                  estimatedDurationMinutes: { type: "number" },
                  complexityLevel: { type: "number" },
                  reviewsKnowledge: { type: "string" }
                }
              }
            }
          }
        }
      });

      setLearningPath(response);
    } catch (error) {
      console.error('Erro ao gerar caminho:', error);
      alert('Ocorreu um erro ao gerar o caminho de aprendizado. Tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const saveLearningPath = async () => {
    if (!learningPath) return;

    setIsSaving(true);
    try {
      const pathData = {
        title: learningPath.title,
        description: learningPath.description,
        interest_area: selectedArea,
        focus_items: JSON.stringify(focusItems),
        difficulty_level: learningPath.adjustedDifficulty || selectedLevel,
        steps: JSON.stringify(learningPath.steps),
        total_steps: learningPath.steps.length,
        completed_steps: 0,
        current_step: 0,
        progress_percentage: 0,
        time_spent_minutes: 0,
        is_active: true,
        is_completed: false,
        started_at: new Date().toISOString()
      };

      await base44.entities.LearningPath.create(pathData);

      // Track user interest
      const context = `${selectedArea} - ${learningPath.adjustedDifficulty || selectedLevel}${focusItems.length > 0 ? ` - Foco: ${focusItems.join(', ')}` : ''}${knowledgeAssessment.length > 0 ? ` - Avaliação: ${knowledgeAssessment.length} tópicos` : ''}`;
      
      await base44.entities.UserInterest.create({
        interaction_type: 'learning_path_started',
        context: context
      });

      alert('Caminho de aprendizado salvo com sucesso!');
      if (onPathSaved) onPathSaved();
      
      // Reset form
      setLearningPath(null);
      setSelectedArea('');
      setFocusItems([]);
      setKnowledgeAssessment([]);
      setSelectedLevel('iniciante');
      setShowKnowledgeAssessment(false);
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('Ocorreu um erro ao salvar o caminho.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Selection Form */}
      <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/20 to-[#FFD1DC]/20 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="clay-icon-small bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8]">
            <Map className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-2xl font-bold text-gray-800">Gerador de Caminho de Aprendizado</h3>
        </div>

        <div className="space-y-5">
          {/* Interest Area */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Área de Interesse
            </label>
            <select
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="w-full clay-inset bg-white/60 px-4 py-3 rounded-[16px] text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#E0BBE4]/50"
            >
              <option value="">Selecione uma área</option>
              {interestAreas.map(area => (
                <option key={area} value={area}>{area}</option>
              ))}
            </select>
          </div>

          {/* Focus Items */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Foco Específico (Opcional)
            </label>
            <p className="text-xs text-gray-600 mb-3">
              Adicione filósofos ou conceitos específicos que deseja explorar (máximo 5)
            </p>
            
            {focusItems.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {focusItems.map((item, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="clay-tag px-3 py-2 bg-gradient-to-r from-[#E0BBE4]/30 to-[#FFD1DC]/30 rounded-[12px] text-sm flex items-center gap-2"
                  >
                    <span>{item}</span>
                    <button
                      onClick={() => removeFocusItem(idx)}
                      className="hover:text-red-600 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </motion.div>
                ))}
              </div>
            )}

            {focusItems.length < 5 && (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={currentFocusInput}
                  onChange={(e) => setCurrentFocusInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFocusItem())}
                  placeholder="Ex: Kant, Utilitarismo, Dialética..."
                  className="flex-1 clay-inset bg-white/60 px-4 py-2 rounded-[14px] text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#E0BBE4]/50"
                />
                <button
                  onClick={addFocusItem}
                  disabled={!currentFocusInput.trim()}
                  className="clay-button px-4 py-2 bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white rounded-[14px] hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Difficulty Level */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Nível Base de Dificuldade
            </label>
            <div className="grid grid-cols-3 gap-3">
              {difficultyLevels.map(level => (
                <button
                  key={level.id}
                  onClick={() => setSelectedLevel(level.id)}
                  className={`clay-card p-4 text-center transition-all ${
                    selectedLevel === level.id
                      ? 'bg-gradient-to-br from-[#A7C7E7]/40 to-[#89CFF0]/40 ring-2 ring-[#A7C7E7]'
                      : 'bg-white/40 hover:scale-[1.02]'
                  }`}
                >
                  <p className="font-bold text-gray-800 text-sm mb-1">{level.name}</p>
                  <p className="text-xs text-gray-600">{level.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Knowledge Assessment Toggle */}
          <div className="clay-card bg-gradient-to-br from-[#B4E7CE]/30 to-[#9FD8C3]/30 p-4 rounded-[16px]">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-[#9FD8C3] mt-0.5" />
                <div>
                  <h4 className="font-bold text-gray-800 mb-1">Avalie seu Conhecimento Atual (Novo!)</h4>
                  <p className="text-xs text-gray-600">
                    Informe o que você já sabe para receber um caminho personalizado com pré-requisitos se necessário
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowKnowledgeAssessment(!showKnowledgeAssessment)}
                className={`clay-button px-4 py-2 rounded-[12px] text-sm font-semibold transition-all ${
                  showKnowledgeAssessment
                    ? 'bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white'
                    : 'bg-white/60 text-gray-700'
                }`}
              >
                {showKnowledgeAssessment ? 'Ocultar' : 'Avaliar'}
              </button>
            </div>
          </div>

          {/* Knowledge Assessment Section */}
          <AnimatePresence>
            {showKnowledgeAssessment && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="clay-card bg-gradient-to-br from-[#A7C7E7]/20 to-[#89CFF0]/20 p-6 rounded-[16px]"
              >
                <h4 className="font-bold text-gray-800 mb-3">Qual seu nível de conhecimento sobre:</h4>
                <p className="text-xs text-gray-600 mb-4">
                  Adicione conceitos, filósofos ou tópicos relacionados à área escolhida (até 8 itens)
                </p>

                {/* Current Knowledge Items */}
                {knowledgeAssessment.length > 0 && (
                  <div className="space-y-3 mb-4">
                    {knowledgeAssessment.map((item, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="clay-card bg-white/60 p-4 rounded-[14px]"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <p className="font-semibold text-gray-800">{item.topic}</p>
                          <button
                            onClick={() => removeKnowledgeItem(idx)}
                            className="text-gray-400 hover:text-red-600 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        
                        <div className="flex gap-2">
                          {understandingLevels.map(level => (
                            <button
                              key={level.id}
                              onClick={() => updateKnowledgeLevel(idx, level.id)}
                              className={`flex-1 clay-card p-2 text-center transition-all ${
                                item.level === level.id
                                  ? 'bg-gradient-to-br from-[#A7C7E7]/50 to-[#89CFF0]/50 ring-2 ring-[#A7C7E7]'
                                  : 'bg-white/40 hover:scale-[1.02]'
                              }`}
                            >
                              <div className="text-lg mb-1">{level.icon}</div>
                              <p className="text-xs font-medium text-gray-700">{level.id}</p>
                            </button>
                          ))}
                        </div>
                        <p className="text-xs text-gray-600 mt-2 text-center">
                          {understandingLevels.find(l => l.id === item.level)?.name}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                )}

                {/* Add Knowledge Item Input */}
                {knowledgeAssessment.length < 8 && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={currentAssessmentInput}
                      onChange={(e) => setCurrentAssessmentInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addKnowledgeItem())}
                      placeholder="Ex: Imperativo Categórico, Platão, Metafísica..."
                      className="flex-1 clay-inset bg-white/60 px-4 py-2 rounded-[14px] text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#A7C7E7]/50"
                    />
                    <button
                      onClick={addKnowledgeItem}
                      disabled={!currentAssessmentInput.trim()}
                      className="clay-button px-4 py-2 bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0] text-white rounded-[14px] hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Generate Button */}
          <button
            onClick={generateLearningPath}
            disabled={isGenerating || !selectedArea}
            className="w-full clay-button px-6 py-4 bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white font-semibold rounded-[16px] hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <>
                <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                Criando seu caminho personalizado...
              </>
            ) : (
              <>
                <PlayCircle className="w-5 h-5" />
                Gerar Caminho de Aprendizado
              </>
            )}
          </button>
        </div>
      </div>

      {/* Generated Learning Path */}
      <AnimatePresence>
        {learningPath && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            {/* Path Header */}
            <div className="clay-card bg-gradient-to-br from-[#A7C7E7]/30 to-[#B4E7CE]/30 p-8 text-center">
              <h2 className="text-3xl font-bold text-gray-800 mb-3">{learningPath.title}</h2>
              <p className="text-gray-700 leading-relaxed mb-4">{learningPath.description}</p>
              
              {/* Adjusted Difficulty Indicator */}
              {learningPath.adjustedDifficulty !== selectedLevel && (
                <div className="clay-card bg-gradient-to-br from-[#FFD1DC]/30 to-[#E0BBE4]/30 p-4 rounded-[14px] mb-4 max-w-2xl mx-auto">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-[#E0BBE4] mt-0.5" />
                    <div className="text-left">
                      <p className="font-bold text-gray-800 mb-1">Nível Ajustado</p>
                      <p className="text-sm text-gray-700">
                        Com base na sua avaliação, ajustamos o nível de <strong>{selectedLevel}</strong> para <strong>{learningPath.adjustedDifficulty}</strong>.
                      </p>
                      {learningPath.difficultyReason && (
                        <p className="text-xs text-gray-600 mt-2">{learningPath.difficultyReason}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap justify-center gap-3 mb-4">
                <span className="clay-tag px-4 py-2 bg-white/60 rounded-[12px] text-sm font-medium">
                  {selectedArea}
                </span>
                <span className="clay-tag px-4 py-2 bg-white/60 rounded-[12px] text-sm font-medium">
                  Nível: {learningPath.adjustedDifficulty || selectedLevel}
                </span>
                <span className="clay-tag px-4 py-2 bg-white/60 rounded-[12px] text-sm font-medium">
                  {learningPath.steps.length} passos
                </span>
                {learningPath.estimatedTotalDuration && (
                  <span className="clay-tag px-4 py-2 bg-white/60 rounded-[12px] text-sm font-medium">
                    ⏱️ {learningPath.estimatedTotalDuration}
                  </span>
                )}
              </div>
              
              {focusItems.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">Focado em:</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {focusItems.map((item, idx) => (
                      <span key={idx} className="clay-tag px-3 py-1 bg-gradient-to-r from-[#E0BBE4]/40 to-[#FFD1DC]/40 rounded-[10px] text-xs">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              <button
                onClick={saveLearningPath}
                disabled={isSaving}
                className="clay-button px-6 py-3 bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white rounded-[16px] hover:scale-105 transition-transform font-semibold disabled:opacity-50 flex items-center gap-2 mx-auto"
              >
                {isSaving ? (
                  <>
                    <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Salvar e Começar Jornada
                  </>
                )}
              </button>
            </div>

            {/* Prerequisites Section (if any) */}
            {learningPath.prerequisites && learningPath.prerequisites.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="clay-card bg-gradient-to-br from-[#FFD1DC]/30 to-[#FFC0CB]/30 p-6"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="clay-icon-small bg-gradient-to-br from-[#FFD1DC] to-[#E0BBE4]">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800">Pré-requisitos Recomendados</h3>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Com base na sua avaliação, recomendamos estudar estes tópicos primeiro para melhor aproveitamento:
                </p>
                <div className="space-y-3">
                  {learningPath.prerequisites.map((prereq, idx) => (
                    <div key={idx} className="clay-card bg-white/50 p-4 rounded-[14px]">
                      <div className="flex items-start gap-3">
                        <div className="clay-icon-small bg-gradient-to-br from-[#FFD1DC] to-[#FFC0CB]">
                          <span className="text-white font-bold text-xs">{idx + 1}</span>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-gray-800 mb-1">{prereq.topic}</h4>
                          <p className="text-sm text-gray-600 mb-2">{prereq.reason}</p>
                          {prereq.estimatedTime && (
                            <span className="text-xs text-gray-500">⏱️ {prereq.estimatedTime}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Learning Steps */}
            <div className="space-y-4">
              {learningPath.steps.map((step, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="clay-card bg-gradient-to-br from-white/50 to-white/30 p-6"
                >
                  <div className="flex items-start gap-4">
                    <div className="clay-icon-small bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] flex-shrink-0">
                      <span className="text-white font-bold">{step.stepNumber}</span>
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="text-xl font-bold text-gray-800">{step.title}</h4>
                        {step.complexityLevel && (
                          <div className="flex gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < step.complexityLevel 
                                    ? 'text-[#E0BBE4] fill-[#E0BBE4]' 
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                      
                      {step.reviewsKnowledge && (
                        <div className="clay-card bg-gradient-to-r from-[#B4E7CE]/20 to-[#9FD8C3]/20 p-3 rounded-[12px] mb-3">
                          <p className="text-xs text-gray-700">
                            <strong>💡 Conexão com seu conhecimento:</strong> {step.reviewsKnowledge}
                          </p>
                        </div>
                      )}
                      
                      <p className="text-gray-700 mb-4">{step.description}</p>
                      
                      <div className="space-y-3">
                        {step.philosophers && step.philosophers.length > 0 && (
                          <div className="flex items-start gap-2">
                            <BookOpen className="w-4 h-4 text-[#A888B5] mt-1 flex-shrink-0" />
                            <div>
                              <p className="text-sm font-semibold text-gray-700 mb-1">Filósofos:</p>
                              <div className="flex flex-wrap gap-2">
                                {step.philosophers.map((phil, pIdx) => (
                                  <span key={pIdx} className="clay-tag px-3 py-1 bg-[#E0BBE4]/20 rounded-[10px] text-xs">
                                    {phil}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {step.keyConcepts && step.keyConcepts.length > 0 && (
                          <div className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-[#B4E7CE] mt-1 flex-shrink-0" />
                            <div>
                              <p className="text-sm font-semibold text-gray-700 mb-1">Conceitos-chave:</p>
                              <div className="flex flex-wrap gap-2">
                                {step.keyConcepts.map((concept, cIdx) => (
                                  <span key={cIdx} className="clay-tag px-3 py-1 bg-[#B4E7CE]/20 rounded-[10px] text-xs">
                                    {concept}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                          {step.recommendedWork && (
                            <p>📖 <span className="font-semibold">Obra:</span> {step.recommendedWork}</p>
                          )}
                          {step.estimatedDurationMinutes && (
                            <p>⏱️ <span className="font-semibold">Duração:</span> ~{Math.ceil(step.estimatedDurationMinutes / 60)} horas</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}