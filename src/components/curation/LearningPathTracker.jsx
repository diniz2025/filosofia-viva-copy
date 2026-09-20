import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle, Circle, Clock, Award, TrendingUp, BookOpen, MessageSquare, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function LearningPathTracker() {
  const [selectedPath, setSelectedPath] = useState(null);
  const [showStepNotes, setShowStepNotes] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [timeSpent, setTimeSpent] = useState('');
  const [difficultyRating, setDifficultyRating] = useState(0);
  const queryClient = useQueryClient();

  const { data: learningPaths, isLoading } = useQuery({
    queryKey: ['learningPaths'],
    queryFn: () => base44.entities.LearningPath.list('-created_date'),
    initialData: []
  });

  const { data: stepProgress } = useQuery({
    queryKey: ['stepProgress', selectedPath?.id],
    queryFn: async () => {
      if (!selectedPath?.id) return [];
      return base44.entities.StepProgress.filter({ learning_path_id: selectedPath.id });
    },
    enabled: !!selectedPath?.id,
    initialData: []
  });

  const completeStepMutation = useMutation({
    mutationFn: async ({ pathId, stepNumber, stepTitle, notes, timeSpentMinutes, difficulty }) => {
      // Create or update step progress
      const existing = stepProgress.find(s => s.step_number === stepNumber);
      
      if (existing) {
        await base44.entities.StepProgress.update(existing.id, {
          is_completed: true,
          notes: notes || existing.notes,
          time_spent_minutes: timeSpentMinutes || existing.time_spent_minutes,
          difficulty_rating: difficulty || existing.difficulty_rating,
          completed_at: new Date().toISOString()
        });
      } else {
        await base44.entities.StepProgress.create({
          learning_path_id: pathId,
          step_number: stepNumber,
          step_title: stepTitle,
          is_completed: true,
          notes: notes,
          time_spent_minutes: timeSpentMinutes || 0,
          difficulty_rating: difficulty,
          completed_at: new Date().toISOString()
        });
      }

      // Update learning path progress
      const steps = JSON.parse(selectedPath.steps);
      const completedCount = stepProgress.filter(s => s.is_completed).length + 1;
      const progressPercentage = Math.round((completedCount / steps.length) * 100);
      const isCompleted = completedCount >= steps.length;
      const nextStep = isCompleted ? steps.length - 1 : stepNumber;

      await base44.entities.LearningPath.update(pathId, {
        completed_steps: completedCount,
        current_step: nextStep,
        progress_percentage: progressPercentage,
        is_completed: isCompleted,
        completed_at: isCompleted ? new Date().toISOString() : null
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['learningPaths'] });
      queryClient.invalidateQueries({ queryKey: ['stepProgress', selectedPath?.id] });
      setShowStepNotes(null);
      setNoteText('');
      setTimeSpent('');
      setDifficultyRating(0);
    }
  });

  const generateNextStepsSuggestion = async (path) => {
    try {
      const steps = JSON.parse(path.steps);
      const completedSteps = stepProgress.filter(s => s.is_completed);
      const avgDifficulty = completedSteps.reduce((acc, s) => acc + (s.difficulty_rating || 3), 0) / (completedSteps.length || 1);
      const avgTimePerStep = completedSteps.reduce((acc, s) => acc + s.time_spent_minutes, 0) / (completedSteps.length || 1);
      
      const prompt = `Baseado no progresso do usuário em um caminho de aprendizado sobre ${path.interest_area} (nível ${path.difficulty_level}):

Passos completados: ${completedSteps.length} de ${steps.length}
Dificuldade média percebida: ${avgDifficulty.toFixed(1)}/5
Tempo médio por passo: ${Math.round(avgTimePerStep)} minutos
Próximo passo planejado: ${steps[path.current_step]?.title || 'Finalizado'}

Forneça em português brasileiro:
1. Sugestão de próximos passos (2-3 sugestões específicas)
2. Recursos alternativos (2-3 livros, artigos ou vídeos)
3. Dicas de estudo baseadas no ritmo do usuário
4. Conceitos para revisar antes de continuar (se aplicável)`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            nextSteps: { type: "array", items: { type: "string" } },
            alternativeResources: { type: "array", items: { type: "string" } },
            studyTips: { type: "string" },
            reviewConcepts: { type: "array", items: { type: "string" } }
          }
        }
      });

      return response;
    } catch (error) {
      console.error('Erro ao gerar sugestões:', error);
      return null;
    }
  };

  const [suggestions, setSuggestions] = useState(null);
  const [isGeneratingSuggestions, setIsGeneratingSuggestions] = useState(false);

  const handleGenerateSuggestions = async (path) => {
    setIsGeneratingSuggestions(true);
    const result = await generateNextStepsSuggestion(path);
    setSuggestions(result);
    setIsGeneratingSuggestions(false);
  };

  const handleCompleteStep = (stepNumber, stepTitle) => {
    setShowStepNotes(stepNumber);
  };

  const submitStepCompletion = () => {
    completeStepMutation.mutate({
      pathId: selectedPath.id,
      stepNumber: showStepNotes,
      stepTitle: JSON.parse(selectedPath.steps)[showStepNotes].title,
      notes: noteText,
      timeSpentMinutes: parseInt(timeSpent) || 0,
      difficulty: difficultyRating
    });
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="clay-loader mx-auto mb-4"></div>
        <p className="text-gray-600">Carregando seus caminhos...</p>
      </div>
    );
  }

  const activePaths = learningPaths.filter(p => p.is_active && !p.is_completed);
  const completedPaths = learningPaths.filter(p => p.is_completed);

  if (!selectedPath) {
    return (
      <div className="space-y-6">
        {/* Active Paths */}
        {activePaths.length > 0 && (
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Caminhos em Andamento</h3>
            <div className="grid gap-6">
              {activePaths.map((path, idx) => {
                const steps = JSON.parse(path.steps);
                return (
                  <motion.button
                    key={path.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    onClick={() => setSelectedPath(path)}
                    className="clay-card bg-gradient-to-br from-[#E0BBE4]/20 to-[#A7C7E7]/20 p-6 text-left hover:scale-[1.02] transition-transform"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="text-xl font-bold text-gray-800 mb-1">{path.title}</h4>
                        <p className="text-sm text-gray-600">{path.description}</p>
                      </div>
                      <div className="clay-icon-small bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3]">
                        <TrendingUp className="w-4 h-4 text-white" />
                      </div>
                    </div>

                    <div className="space-y-3">
                      {/* Progress Bar */}
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-gray-700 font-semibold">
                            Progresso: {path.completed_steps || 0}/{path.total_steps}
                          </span>
                          <span className="text-[#B4E7CE] font-bold">{path.progress_percentage || 0}%</span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#B4E7CE] to-[#9FD8C3] transition-all duration-500"
                            style={{ width: `${path.progress_percentage || 0}%` }}
                          />
                        </div>
                      </div>

                      {/* Info Tags */}
                      <div className="flex flex-wrap gap-2">
                        <span className="clay-tag px-3 py-1 bg-white/60 rounded-[10px] text-xs">
                          {path.interest_area}
                        </span>
                        <span className="clay-tag px-3 py-1 bg-white/60 rounded-[10px] text-xs">
                          {path.difficulty_level}
                        </span>
                        <span className="clay-tag px-3 py-1 bg-white/60 rounded-[10px] text-xs">
                          Passo atual: {(path.current_step || 0) + 1}
                        </span>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {/* Completed Paths */}
        {completedPaths.length > 0 && (
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Caminhos Concluídos</h3>
            <div className="grid md:grid-cols-2 gap-4">
              {completedPaths.map((path, idx) => (
                <motion.button
                  key={path.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => setSelectedPath(path)}
                  className="clay-card bg-gradient-to-br from-[#FFD1DC]/20 to-[#E0BBE4]/20 p-4 text-left hover:scale-[1.02] transition-transform"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Award className="w-5 h-5 text-[#D4A5D8]" />
                    <h4 className="font-bold text-gray-800">{path.title}</h4>
                  </div>
                  <p className="text-xs text-gray-600">
                    Concluído em {new Date(path.completed_at).toLocaleDateString('pt-BR')}
                  </p>
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {activePaths.length === 0 && completedPaths.length === 0 && (
          <div className="text-center py-12">
            <div className="clay-card bg-white/40 p-12 max-w-md mx-auto">
              <BookOpen className="w-16 h-16 text-[#A888B5] opacity-30 mx-auto mb-4" />
              <p className="text-gray-600 text-lg">
                Você ainda não tem caminhos de aprendizado salvos
              </p>
              <p className="text-gray-500 text-sm mt-2">
                Gere um caminho personalizado para começar sua jornada
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Selected Path View
  const steps = JSON.parse(selectedPath.steps);
  const focusItems = selectedPath.focus_items ? JSON.parse(selectedPath.focus_items) : [];

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <button
        onClick={() => {setSelectedPath(null); setSuggestions(null);}}
        className="clay-pill px-4 py-2 bg-white/60 text-gray-700 rounded-[14px] hover:scale-105 transition-all"
      >
        ← Voltar aos Caminhos
      </button>

      {/* Path Header */}
      <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/30 to-[#A7C7E7]/30 p-8">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">{selectedPath.title}</h2>
            <p className="text-gray-700 mb-4">{selectedPath.description}</p>
          </div>
          {selectedPath.is_completed && (
            <div className="clay-icon-small bg-gradient-to-br from-[#FFD1DC] to-[#E0BBE4]">
              <Award className="w-5 h-5 text-white" />
            </div>
          )}
        </div>

        {/* Progress */}
        <div className="mb-4">
          <div className="flex justify-between text-sm mb-2">
            <span className="font-semibold text-gray-700">
              Progresso: {selectedPath.completed_steps}/{selectedPath.total_steps} passos
            </span>
            <span className="text-[#B4E7CE] font-bold">{selectedPath.progress_percentage}%</span>
          </div>
          <div className="h-3 bg-white/60 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#B4E7CE] to-[#9FD8C3]"
              style={{ width: `${selectedPath.progress_percentage}%` }}
            />
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2">
          <span className="clay-tag px-3 py-1 bg-white/60 rounded-[10px] text-sm">
            {selectedPath.interest_area}
          </span>
          <span className="clay-tag px-3 py-1 bg-white/60 rounded-[10px] text-sm">
            {selectedPath.difficulty_level}
          </span>
          {focusItems.map((item, idx) => (
            <span key={idx} className="clay-tag px-3 py-1 bg-gradient-to-r from-[#FFD1DC]/40 to-[#E0BBE4]/40 rounded-[10px] text-sm">
              🎯 {item}
            </span>
          ))}
        </div>

        {/* AI Suggestions Button */}
        {!selectedPath.is_completed && selectedPath.completed_steps > 0 && (
          <div className="mt-4">
            <button
              onClick={() => handleGenerateSuggestions(selectedPath)}
              disabled={isGeneratingSuggestions}
              className="clay-button px-5 py-2 bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0] text-white rounded-[14px] hover:scale-105 transition-transform text-sm font-semibold disabled:opacity-50 flex items-center gap-2"
            >
              {isGeneratingSuggestions ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Gerando...
                </>
              ) : (
                <>
                  <TrendingUp className="w-4 h-4" />
                  Sugestões Personalizadas de IA
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* AI Suggestions */}
      <AnimatePresence>
        {suggestions && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="clay-card bg-gradient-to-br from-[#B4E7CE]/30 to-[#9FD8C3]/30 p-6"
          >
            <h3 className="text-xl font-bold text-gray-800 mb-4">Recomendações Personalizadas</h3>
            
            <div className="space-y-4">
              {/* Next Steps */}
              {suggestions.nextSteps && suggestions.nextSteps.length > 0 && (
                <div>
                  <h4 className="font-bold text-gray-800 mb-2">Próximos Passos Sugeridos:</h4>
                  <ul className="space-y-2">
                    {suggestions.nextSteps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <TrendingUp className="w-4 h-4 text-[#B4E7CE] mt-1 flex-shrink-0" />
                        <span className="text-gray-700 text-sm">{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Alternative Resources */}
              {suggestions.alternativeResources && suggestions.alternativeResources.length > 0 && (
                <div>
                  <h4 className="font-bold text-gray-800 mb-2">Recursos Alternativos:</h4>
                  <ul className="space-y-2">
                    {suggestions.alternativeResources.map((resource, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <BookOpen className="w-4 h-4 text-[#A7C7E7] mt-1 flex-shrink-0" />
                        <span className="text-gray-700 text-sm">{resource}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Study Tips */}
              {suggestions.studyTips && (
                <div className="clay-card bg-white/50 p-4 rounded-[14px]">
                  <h4 className="font-bold text-gray-800 mb-2">Dicas de Estudo:</h4>
                  <p className="text-gray-700 text-sm">{suggestions.studyTips}</p>
                </div>
              )}

              {/* Review Concepts */}
              {suggestions.reviewConcepts && suggestions.reviewConcepts.length > 0 && (
                <div>
                  <h4 className="font-bold text-gray-800 mb-2">Conceitos para Revisar:</h4>
                  <div className="flex flex-wrap gap-2">
                    {suggestions.reviewConcepts.map((concept, idx) => (
                      <span key={idx} className="clay-tag px-3 py-1 bg-white/60 rounded-[10px] text-xs">
                        {concept}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Steps List */}
      <div className="space-y-4">
        {steps.map((step, idx) => {
          const stepProgressData = stepProgress.find(s => s.step_number === idx);
          const isCompleted = stepProgressData?.is_completed;
          const isCurrent = idx === selectedPath.current_step && !selectedPath.is_completed;

          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`clay-card p-6 ${
                isCompleted 
                  ? 'bg-gradient-to-br from-[#B4E7CE]/20 to-[#9FD8C3]/20'
                  : isCurrent
                  ? 'bg-gradient-to-br from-[#FFD1DC]/30 to-[#E0BBE4]/30 ring-2 ring-[#E0BBE4]'
                  : 'bg-white/40'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`clay-icon-small flex-shrink-0 ${
                  isCompleted 
                    ? 'bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3]'
                    : isCurrent
                    ? 'bg-gradient-to-br from-[#FFD1DC] to-[#E0BBE4]'
                    : 'bg-gray-300'
                }`}>
                  {isCompleted ? (
                    <CheckCircle className="w-5 h-5 text-white" />
                  ) : (
                    <Circle className="w-5 h-5 text-white" />
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="text-lg font-bold text-gray-800">{step.title}</h4>
                    {isCurrent && (
                      <span className="clay-tag px-3 py-1 bg-gradient-to-r from-[#FFD1DC] to-[#E0BBE4] text-white rounded-[10px] text-xs font-semibold">
                        Atual
                      </span>
                    )}
                  </div>

                  <p className="text-gray-700 mb-3 text-sm">{step.description}</p>

                  {/* Step Details */}
                  <div className="space-y-2 mb-3">
                    {step.philosophers && step.philosophers.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {step.philosophers.map((phil, pIdx) => (
                          <span key={pIdx} className="clay-tag px-2 py-1 bg-[#E0BBE4]/20 rounded-[8px] text-xs">
                            {phil}
                          </span>
                        ))}
                      </div>
                    )}
                    
                    {step.estimatedDurationMinutes && (
                      <p className="text-xs text-gray-600">
                        <Clock className="w-3 h-3 inline mr-1" />
                        ~{Math.ceil(step.estimatedDurationMinutes / 60)} horas
                      </p>
                    )}
                  </div>

                  {/* Progress Data */}
                  {stepProgressData && (
                    <div className="clay-card bg-white/50 p-3 rounded-[12px] mb-3">
                      <div className="flex items-center gap-4 text-xs text-gray-600">
                        {stepProgressData.time_spent_minutes > 0 && (
                          <span>⏱️ {stepProgressData.time_spent_minutes} min</span>
                        )}
                        {stepProgressData.difficulty_rating > 0 && (
                          <span className="flex items-center gap-1">
                            <Star className="w-3 h-3" />
                            {stepProgressData.difficulty_rating}/5
                          </span>
                        )}
                      </div>
                      {stepProgressData.notes && (
                        <p className="text-xs text-gray-700 mt-2 italic">"{stepProgressData.notes}"</p>
                      )}
                    </div>
                  )}

                  {/* Complete Button */}
                  {!isCompleted && (isCurrent || selectedPath.is_completed) && (
                    <button
                      onClick={() => handleCompleteStep(idx, step.title)}
                      className="clay-button px-4 py-2 bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white rounded-[12px] hover:scale-105 transition-transform text-sm font-semibold flex items-center gap-2"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Marcar como Concluído
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Step Completion Modal */}
      <AnimatePresence>
        {showStepNotes !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-6"
            onClick={() => setShowStepNotes(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="clay-card bg-white p-6 max-w-lg w-full"
            >
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#B4E7CE]" />
                Completar Passo
              </h3>

              <div className="space-y-4">
                {/* Notes */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Anotações (opcional)
                  </label>
                  <textarea
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Principais aprendizados, dúvidas ou reflexões..."
                    className="w-full clay-inset bg-gray-50 px-4 py-3 rounded-[14px] text-sm focus:outline-none focus:ring-2 focus:ring-[#B4E7CE]/50 min-h-[100px]"
                  />
                </div>

                {/* Time Spent */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Tempo gasto (minutos)
                  </label>
                  <input
                    type="number"
                    value={timeSpent}
                    onChange={(e) => setTimeSpent(e.target.value)}
                    placeholder="Ex: 120"
                    className="w-full clay-inset bg-gray-50 px-4 py-2 rounded-[14px] text-sm focus:outline-none focus:ring-2 focus:ring-[#B4E7CE]/50"
                  />
                </div>

                {/* Difficulty Rating */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Dificuldade percebida
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map(rating => (
                      <button
                        key={rating}
                        onClick={() => setDifficultyRating(rating)}
                        className={`clay-icon-small transition-all ${
                          difficultyRating >= rating
                            ? 'bg-gradient-to-br from-[#FFD1DC] to-[#E0BBE4]'
                            : 'bg-gray-200'
                        }`}
                      >
                        <Star className={`w-4 h-4 ${difficultyRating >= rating ? 'text-white fill-white' : 'text-gray-400'}`} />
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">1 = Muito Fácil, 5 = Muito Difícil</p>
                </div>

                {/* Buttons */}
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setShowStepNotes(null)}
                    className="flex-1 clay-pill px-4 py-2 bg-gray-200 text-gray-700 rounded-[12px] hover:scale-105 transition-transform font-semibold"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={submitStepCompletion}
                    disabled={completeStepMutation.isLoading}
                    className="flex-1 clay-button px-4 py-2 bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white rounded-[12px] hover:scale-105 transition-transform font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {completeStepMutation.isLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Salvando...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        Concluir
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}