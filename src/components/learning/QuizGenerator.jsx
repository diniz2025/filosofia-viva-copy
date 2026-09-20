import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Brain, Award, CheckCircle, X, Clock, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function QuizGenerator() {
  const [selectedPath, setSelectedPath] = useState(null);
  const [quizDifficulty, setQuizDifficulty] = useState('médio');
  const [quiz, setQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [startTime, setStartTime] = useState(null);

  const { data: learningPaths, isLoading } = useQuery({
    queryKey: ['learningPaths'],
    queryFn: () => base44.entities.LearningPath.list('-created_date'),
    initialData: []
  });

  const activePaths = learningPaths.filter(p => p.is_active);

  const generateQuiz = async () => {
    if (!selectedPath) {
      alert('Selecione um caminho de aprendizado');
      return;
    }

    setIsGenerating(true);
    setQuiz(null);
    setUserAnswers({});
    setCurrentQuestion(0);
    setShowResults(false);

    try {
      const steps = JSON.parse(selectedPath.steps);
      const completedSteps = steps.slice(0, selectedPath.current_step + 1);
      
      const philosophersStudied = [...new Set(completedSteps.flatMap(s => s.philosophers || []))];
      const conceptsStudied = [...new Set(completedSteps.flatMap(s => s.keyConcepts || []))];

      const prompt = `Crie um quiz personalizado em português brasileiro baseado no progresso de aprendizado do usuário:

Caminho: ${selectedPath.title}
Área: ${selectedPath.interest_area}
Nível: ${selectedPath.difficulty_level}
Progresso: ${selectedPath.completed_steps}/${selectedPath.total_steps} passos completados
Filósofos estudados: ${philosophersStudied.join(', ')}
Conceitos estudados: ${conceptsStudied.join(', ')}
Dificuldade do quiz: ${quizDifficulty}

Crie 8-10 questões de múltipla escolha que:
1. Testem a compreensão dos conceitos estudados
2. Relacionem ideias de diferentes filósofos
3. Incluam questões de aplicação prática
4. Sejam apropriadas para o nível de dificuldade escolhido
5. Cada questão deve ter 4 alternativas (A, B, C, D)
6. Inclua uma breve explicação da resposta correta

As questões devem ser desafiadoras mas justas, baseadas no conteúdo que o usuário já estudou.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            quizTitle: { type: "string" },
            questions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  question: { type: "string" },
                  options: {
                    type: "object",
                    properties: {
                      A: { type: "string" },
                      B: { type: "string" },
                      C: { type: "string" },
                      D: { type: "string" }
                    }
                  },
                  correctAnswer: { type: "string" },
                  explanation: { type: "string" },
                  relatedPhilosopher: { type: "string" }
                }
              }
            }
          }
        }
      });

      setQuiz(response);
      setStartTime(Date.now());
    } catch (error) {
      console.error('Erro ao gerar quiz:', error);
      alert('Ocorreu um erro ao gerar o quiz. Tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAnswerSelect = (answer) => {
    setUserAnswers({
      ...userAnswers,
      [currentQuestion]: answer
    });
  };

  const handleNextQuestion = () => {
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmitQuiz = async () => {
    const correctCount = quiz.questions.filter(
      (q, idx) => userAnswers[idx] === q.correctAnswer
    ).length;
    
    const scorePercentage = Math.round((correctCount / quiz.questions.length) * 100);
    const timeTaken = Math.round((Date.now() - startTime) / 1000);

    try {
      await base44.entities.QuizResult.create({
        learning_path_id: selectedPath.id,
        quiz_title: quiz.quizTitle,
        topic: selectedPath.interest_area,
        total_questions: quiz.questions.length,
        correct_answers: correctCount,
        score_percentage: scorePercentage,
        time_taken_seconds: timeTaken,
        questions_data: JSON.stringify({ questions: quiz.questions, userAnswers }),
        difficulty_level: quizDifficulty
      });
    } catch (error) {
      console.log('Could not save quiz result:', error);
    }

    setShowResults(true);
  };

  const calculateScore = () => {
    const correctCount = quiz.questions.filter(
      (q, idx) => userAnswers[idx] === q.correctAnswer
    ).length;
    return {
      correct: correctCount,
      total: quiz.questions.length,
      percentage: Math.round((correctCount / quiz.questions.length) * 100)
    };
  };

  const resetQuiz = () => {
    setQuiz(null);
    setUserAnswers({});
    setCurrentQuestion(0);
    setShowResults(false);
    setSelectedPath(null);
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="clay-loader mx-auto mb-4"></div>
        <p className="text-gray-600">Carregando...</p>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="space-y-6">
        {/* Quiz Setup */}
        <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/20 to-[#FFD1DC]/20 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="clay-icon-small bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8]">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800">Gerador de Quiz Personalizado</h3>
          </div>

          <div className="space-y-5">
            {/* Select Learning Path */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Selecione o Caminho de Aprendizado
              </label>
              {activePaths.length === 0 ? (
                <p className="text-sm text-gray-600 italic">
                  Você precisa ter um caminho de aprendizado ativo para gerar um quiz.
                </p>
              ) : (
                <select
                  value={selectedPath?.id || ''}
                  onChange={(e) => {
                    const path = activePaths.find(p => p.id === e.target.value);
                    setSelectedPath(path);
                  }}
                  className="w-full clay-inset bg-white/60 px-4 py-3 rounded-[16px] text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#E0BBE4]/50"
                >
                  <option value="">Escolha um caminho</option>
                  {activePaths.map(path => (
                    <option key={path.id} value={path.id}>
                      {path.title} ({path.completed_steps}/{path.total_steps} passos)
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Difficulty Level */}
            {selectedPath && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Dificuldade do Quiz
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {['fácil', 'médio', 'difícil'].map(level => (
                    <button
                      key={level}
                      onClick={() => setQuizDifficulty(level)}
                      className={`clay-card p-4 text-center transition-all ${
                        quizDifficulty === level
                          ? 'bg-gradient-to-br from-[#A7C7E7]/40 to-[#89CFF0]/40 ring-2 ring-[#A7C7E7]'
                          : 'bg-white/40 hover:scale-[1.02]'
                      }`}
                    >
                      <p className="font-bold text-gray-800 text-sm capitalize">{level}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Info */}
            {selectedPath && (
              <div className="clay-card bg-white/50 p-4 rounded-[14px]">
                <p className="text-sm text-gray-700">
                  <strong>Progresso:</strong> {selectedPath.completed_steps}/{selectedPath.total_steps} passos completados
                </p>
                <p className="text-sm text-gray-700 mt-1">
                  <strong>Área:</strong> {selectedPath.interest_area}
                </p>
              </div>
            )}

            {/* Generate Button */}
            <button
              onClick={generateQuiz}
              disabled={isGenerating || !selectedPath}
              className="w-full clay-button px-6 py-4 bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white font-semibold rounded-[16px] hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                  Gerando quiz personalizado...
                </>
              ) : (
                <>
                  <Brain className="w-5 h-5" />
                  Gerar Quiz
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showResults) {
    const score = calculateScore();
    const timeTaken = Math.round((Date.now() - startTime) / 1000);

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="space-y-6"
      >
        {/* Results Header */}
        <div className={`clay-card p-8 text-center ${
          score.percentage >= 70 
            ? 'bg-gradient-to-br from-[#B4E7CE]/30 to-[#9FD8C3]/30'
            : 'bg-gradient-to-br from-[#FFD1DC]/30 to-[#FFC0CB]/30'
        }`}>
          <div className={`clay-icon mx-auto mb-4 ${
            score.percentage >= 70
              ? 'bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3]'
              : 'bg-gradient-to-br from-[#FFD1DC] to-[#E0BBE4]'
          }`}>
            <Award className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-4xl font-bold text-gray-800 mb-2">{score.percentage}%</h2>
          <p className="text-xl text-gray-700 mb-4">
            {score.correct} de {score.total} questões corretas
          </p>
          <div className="flex justify-center gap-4 text-sm text-gray-600">
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {Math.floor(timeTaken / 60)}:{(timeTaken % 60).toString().padStart(2, '0')}
            </span>
            <span>Dificuldade: {quizDifficulty}</span>
          </div>
          
          <div className="mt-6">
            <button
              onClick={resetQuiz}
              className="clay-button px-6 py-3 bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white rounded-[16px] hover:scale-105 transition-transform font-semibold flex items-center gap-2 mx-auto"
            >
              <RefreshCw className="w-5 h-5" />
              Fazer Novo Quiz
            </button>
          </div>
        </div>

        {/* Question Review */}
        <div className="space-y-4">
          <h3 className="text-2xl font-bold text-gray-800 text-center">Revisão das Questões</h3>
          {quiz.questions.map((q, idx) => {
            const userAnswer = userAnswers[idx];
            const isCorrect = userAnswer === q.correctAnswer;

            return (
              <div
                key={idx}
                className={`clay-card p-6 ${
                  isCorrect
                    ? 'bg-gradient-to-br from-[#B4E7CE]/20 to-[#9FD8C3]/20'
                    : 'bg-gradient-to-br from-[#FFD1DC]/20 to-[#FFC0CB]/20'
                }`}
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className={`clay-icon-small ${
                    isCorrect
                      ? 'bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3]'
                      : 'bg-gradient-to-br from-[#FFD1DC] to-[#E0BBE4]'
                  }`}>
                    {isCorrect ? (
                      <CheckCircle className="w-5 h-5 text-white" />
                    ) : (
                      <X className="w-5 h-5 text-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-gray-800 mb-3">Questão {idx + 1}: {q.question}</p>
                    
                    <div className="space-y-2 mb-3">
                      {Object.entries(q.options).map(([key, value]) => {
                        const isUserAnswer = userAnswer === key;
                        const isCorrectAnswer = q.correctAnswer === key;

                        return (
                          <div
                            key={key}
                            className={`p-3 rounded-[12px] ${
                              isCorrectAnswer
                                ? 'bg-[#B4E7CE]/30 border-2 border-[#B4E7CE]'
                                : isUserAnswer
                                ? 'bg-[#FFD1DC]/30 border-2 border-[#FFD1DC]'
                                : 'bg-white/50'
                            }`}
                          >
                            <span className="font-semibold">{key})</span> {value}
                            {isCorrectAnswer && <span className="ml-2 text-[#B4E7CE]">✓ Correta</span>}
                            {isUserAnswer && !isCorrectAnswer && <span className="ml-2 text-[#FFD1DC]">✗ Sua resposta</span>}
                          </div>
                        );
                      })}
                    </div>

                    <div className="clay-card bg-white/60 p-4 rounded-[14px]">
                      <p className="text-sm font-semibold text-gray-800 mb-1">Explicação:</p>
                      <p className="text-sm text-gray-700">{q.explanation}</p>
                      {q.relatedPhilosopher && (
                        <p className="text-xs text-gray-600 mt-2">
                          Relacionado a: <span className="font-semibold">{q.relatedPhilosopher}</span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    );
  }

  // Quiz Taking Interface
  const question = quiz.questions[currentQuestion];
  const progress = Math.round(((currentQuestion + 1) / quiz.questions.length) * 100);

  return (
    <div className="space-y-6">
      {/* Quiz Header */}
      <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/30 to-[#A7C7E7]/30 p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-3 text-center">{quiz.quizTitle}</h2>
        <div className="flex justify-between items-center text-sm text-gray-700 mb-2">
          <span>Questão {currentQuestion + 1} de {quiz.questions.length}</span>
          <span>{Object.keys(userAnswers).length} respondidas</span>
        </div>
        <div className="h-2 bg-white/60 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#E0BBE4] to-[#A7C7E7] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Current Question */}
      <motion.div
        key={currentQuestion}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="clay-card bg-white/60 p-8"
      >
        <p className="text-xl font-bold text-gray-800 mb-6">{question.question}</p>

        <div className="space-y-3">
          {Object.entries(question.options).map(([key, value]) => {
            const isSelected = userAnswers[currentQuestion] === key;

            return (
              <button
                key={key}
                onClick={() => handleAnswerSelect(key)}
                className={`w-full text-left p-4 rounded-[16px] transition-all ${
                  isSelected
                    ? 'clay-card bg-gradient-to-br from-[#E0BBE4]/30 to-[#D4A5D8]/30 ring-2 ring-[#E0BBE4]'
                    : 'clay-card bg-white/60 hover:scale-[1.01]'
                }`}
              >
                <span className="font-bold text-gray-800">{key})</span> <span className="text-gray-700">{value}</span>
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <button
          onClick={handlePreviousQuestion}
          disabled={currentQuestion === 0}
          className="clay-button px-6 py-3 bg-white/60 text-gray-700 rounded-[16px] hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
        >
          ← Anterior
        </button>

        {currentQuestion === quiz.questions.length - 1 ? (
          <button
            onClick={handleSubmitQuiz}
            disabled={Object.keys(userAnswers).length !== quiz.questions.length}
            className="clay-button px-8 py-3 bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white rounded-[16px] hover:scale-105 transition-transform font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Finalizar Quiz
          </button>
        ) : (
          <button
            onClick={handleNextQuestion}
            className="clay-button px-6 py-3 bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white rounded-[16px] hover:scale-105 transition-transform font-semibold"
          >
            Próxima →
          </button>
        )}
      </div>
    </div>
  );
}