import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { MessageSquare, Swords, ArrowLeft, Play } from 'lucide-react';
import { motion } from 'framer-motion';
import PhilosopherSelector from '../components/debate/PhilosopherSelector';
import TopicSelector from '../components/debate/TopicSelector';
import DebateDisplay from '../components/debate/DebateDisplay';
import DebateSummary from '../components/debate/DebateSummary';

export default function Debate() {
  const navigate = useNavigate();
  const [philosopher1, setPhilosopher1] = useState('');
  const [philosopher2, setPhilosopher2] = useState('');
  const [style1, setStyle1] = useState('dialectic');
  const [style2, setStyle2] = useState('dialectic');
  const [topic, setTopic] = useState('');
  const [debate, setDebate] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [userSide, setUserSide] = useState(null);
  const [userInterventions, setUserInterventions] = useState([]);
  const [isProcessingIntervention, setIsProcessingIntervention] = useState(false);
  const [debateSummary, setDebateSummary] = useState(null);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);

  const philosophers = [
    'Sócrates', 'Platão', 'Aristóteles', 'Sêneca', 'Marco Aurélio',
    'Santo Agostinho', 'São Tomás de Aquino', 'Descartes', 'Spinoza',
    'Locke', 'Hume', 'Kant', 'Hegel', 'Schopenhauer', 'Kierkegaard',
    'Mill', 'Marx', 'Nietzsche', 'Sartre', 'Camus', 'Foucault', 'Rawls'
  ];

  const styleDescriptions = {
    dialectic: 'dialético, questionador e buscando síntese através do diálogo',
    assertive: 'assertivo, com afirmações fortes e diretas',
    socratic: 'socrático, fazendo perguntas que levam à reflexão',
    empathetic: 'empático, compreensivo e considerando múltiplas perspectivas'
  };

  const randomizePhilosophers = () => {
    const shuffled = [...philosophers].sort(() => Math.random() - 0.5);
    setPhilosopher1(shuffled[0]);
    setPhilosopher2(shuffled[1]);
  };

  const generateDebate = async () => {
    if (!philosopher1 || !philosopher2 || !topic) {
      alert('Por favor, selecione dois filósofos e um tema para o debate');
      return;
    }

    if (philosopher1 === philosopher2) {
      alert('Por favor, selecione dois filósofos diferentes');
      return;
    }

    setIsGenerating(true);
    setDebate(null);
    setUserSide(null);
    setUserInterventions([]);
    setDebateSummary(null);

    try {
      const prompt = `Crie um debate filosófico detalhado em português brasileiro entre ${philosopher1} e ${philosopher2} sobre o tema: "${topic}".

${philosopher1} deve argumentar de forma ${styleDescriptions[style1]}.
${philosopher2} deve argumentar de forma ${styleDescriptions[style2]}.

O debate deve incluir:
1. Uma breve descrição do tema (2 frases)
2. 4 rodadas de argumentação, onde cada filósofo apresenta seus pontos de vista de acordo com sua filosofia real e histórica, mas seguindo o estilo de argumentação especificado
3. Cada argumento deve ter 3-4 frases e refletir autenticamente o pensamento do filósofo, adaptado ao estilo escolhido
4. As rodadas devem criar um diálogo progressivo, com cada argumento respondendo ou desenvolvendo pontos anteriores
5. Uma conclusão neutra que resume as principais diferenças filosóficas (3-4 frases)

Os argumentos devem ser:
- Autênticos ao pensamento histórico de cada filósofo
- Adaptados ao estilo de argumentação escolhido
- Profundos e intelectualmente rigorosos
- Acessíveis ao público geral
- Respeitosos e construtivos`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            topic: { type: "string" },
            description: { type: "string" },
            philosopher1: { type: "string" },
            philosopher2: { type: "string" },
            rounds: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  argument1: { type: "string" },
                  argument2: { type: "string" }
                }
              }
            },
            conclusion: { type: "string" }
          }
        }
      });

      setDebate({
        ...response,
        style1: styleDescriptions[style1].split(',')[0],
        style2: styleDescriptions[style2].split(',')[0]
      });
    } catch (error) {
      console.error('Erro ao gerar debate:', error);
      alert('Ocorreu um erro ao gerar o debate. Tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleChooseSide = (side) => {
    setUserSide(side);
  };

  const handleUserIntervention = async (intervention, roundIndex) => {
    setIsProcessingIntervention(true);

    try {
      // Add user intervention to the list
      const newIntervention = {
        round: roundIndex,
        text: intervention
      };
      setUserInterventions(prev => [...prev, newIntervention]);

      // Generate response from philosophers considering the intervention
      const contextRounds = debate.rounds.slice(0, roundIndex + 1);
      const prompt = `No debate sobre "${debate.topic}" entre ${debate.philosopher1} e ${debate.philosopher2}, na rodada ${roundIndex + 1}, um participante apoiando ${userSide} fez a seguinte intervenção:

"${intervention}"

Contexto do debate até agora:
${contextRounds.map((r, i) => `
Rodada ${i + 1}:
${debate.philosopher1}: ${r.argument1}
${debate.philosopher2}: ${r.argument2}
`).join('\n')}

Gere as próximas rodadas do debate (rodadas ${roundIndex + 2} até 4) considerando esta intervenção do usuário. Os filósofos devem:
1. Reconhecer ou responder à intervenção quando relevante
2. Continuar seus argumentos de forma consistente com suas filosofias
3. Manter o mesmo estilo de argumentação (${debate.philosopher1}: ${debate.style1}, ${debate.philosopher2}: ${debate.style2})

Forneça apenas as rodadas restantes do debate.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            remainingRounds: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  argument1: { type: "string" },
                  argument2: { type: "string" }
                }
              }
            }
          }
        }
      });

      // Update debate with new rounds
      setDebate(prev => ({
        ...prev,
        rounds: [
          ...prev.rounds.slice(0, roundIndex + 1),
          ...response.remainingRounds
        ]
      }));

    } catch (error) {
      console.error('Erro ao processar intervenção:', error);
      alert('Ocorreu um erro ao processar sua intervenção. Tente novamente.');
    } finally {
      setIsProcessingIntervention(false);
    }
  };

  const generateDebateSummary = async () => {
    if (!debate) return;

    setIsGeneratingSummary(true);

    try {
      const interventionsText = userInterventions.length > 0 
        ? `\n\nO usuário, apoiando ${userSide}, fez ${userInterventions.length} intervenção(ões):\n${userInterventions.map(i => `Rodada ${i.round + 1}: "${i.text}"`).join('\n')}`
        : '';

      const prompt = `Crie um resumo detalhado em português brasileiro do debate filosófico sobre "${debate.topic}" entre ${debate.philosopher1} e ${debate.philosopher2}.${interventionsText}

Rodadas do debate:
${debate.rounds.map((r, i) => `
Rodada ${i + 1}:
${debate.philosopher1}: ${r.argument1}
${debate.philosopher2}: ${r.argument2}
`).join('\n')}

Conclusão: ${debate.conclusion}

Forneça:
1. Um resumo geral do debate (3-4 frases)
2. 3-4 argumentos principais de cada filósofo
3. Pontos de acordo entre os filósofos (2-3 frases)
4. Principais divergências (2-3 frases)
5. Impacto filosófico e relevância do debate (2-3 frases)
${userInterventions.length > 0 ? '6. Como a participação do usuário influenciou o debate (2-3 frases)' : ''}`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            overview: { type: "string" },
            philosopher1Name: { type: "string" },
            philosopher1KeyPoints: { type: "array", items: { type: "string" } },
            philosopher2Name: { type: "string" },
            philosopher2KeyPoints: { type: "array", items: { type: "string" } },
            areasOfAgreement: { type: "string" },
            keyDisagreements: { type: "string" },
            philosophicalImpact: { type: "string" },
            userContribution: { type: "string" }
          }
        }
      });

      setDebateSummary(response);
    } catch (error) {
      console.error('Erro ao gerar resumo:', error);
      alert('Ocorreu um erro ao gerar o resumo. Tente novamente.');
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const handleNewDebate = () => {
    setDebate(null);
    setUserSide(null);
    setUserInterventions([]);
    setDebateSummary(null);
    setPhilosopher1('');
    setPhilosopher2('');
    setTopic('');
    setStyle1('dialectic');
    setStyle2('dialectic');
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
                <Swords className="w-8 h-8 text-white" />
              </div>
              <div className="clay-icon bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0]">
                <MessageSquare className="w-8 h-8 text-white" />
              </div>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-4">
              Debate Filosófico<span className="text-[#D4A5D8]">.</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto font-medium">
              Testemunhe e participe de debates entre grandes pensadores da história
            </p>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="max-w-6xl mx-auto">
          {!debate ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              {/* Philosopher Selection */}
              <PhilosopherSelector
                philosopher1={philosopher1}
                philosopher2={philosopher2}
                onPhilosopher1Change={setPhilosopher1}
                onPhilosopher2Change={setPhilosopher2}
                onRandomize={randomizePhilosophers}
                style1={style1}
                style2={style2}
                onStyle1Change={setStyle1}
                onStyle2Change={setStyle2}
              />

              {/* Topic Selection */}
              <TopicSelector
                topic={topic}
                onTopicChange={setTopic}
                onCustomTopic={setTopic}
              />

              {/* Generate Button */}
              <div className="text-center">
                <button
                  onClick={generateDebate}
                  disabled={isGenerating || !philosopher1 || !philosopher2 || !topic}
                  className="clay-button px-8 py-4 bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white font-bold text-lg rounded-[20px] hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 mx-auto"
                >
                  {isGenerating ? (
                    <>
                      <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                      Gerando Debate...
                    </>
                  ) : (
                    <>
                      <Play className="w-6 h-6" />
                      Iniciar Debate Filosófico
                    </>
                  )}
                </button>
              </div>

              {/* Info Card */}
              <div className="clay-card bg-gradient-to-br from-white/40 to-white/20 p-8 text-center max-w-2xl mx-auto mt-8">
                <Swords className="w-12 h-12 text-[#A888B5] opacity-50 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-800 mb-3">Como Funciona?</h3>
                <p className="text-gray-600 leading-relaxed">
                  Selecione dois filósofos, escolha seus estilos de argumentação e um tema de debate. 
                  Nossa IA irá gerar um debate autêntico baseado nas filosofias reais de cada pensador. 
                  Você pode escolher apoiar um dos lados e <strong>intervir com seus próprios argumentos</strong> durante o debate!
                  No final, receba um resumo completo gerado por IA.
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {/* Action Buttons */}
              <div className="flex flex-wrap justify-center gap-4 mb-8">
                <button
                  onClick={handleNewDebate}
                  className="clay-pill px-6 py-3 bg-white/60 text-gray-700 rounded-[16px] hover:scale-105 transition-all font-semibold"
                >
                  Novo Debate
                </button>
                
                {!debateSummary && debate.rounds.length >= 4 && (
                  <button
                    onClick={generateDebateSummary}
                    disabled={isGeneratingSummary}
                    className="clay-button px-6 py-3 bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white rounded-[16px] hover:scale-105 transition-transform font-semibold disabled:opacity-50 flex items-center gap-2"
                  >
                    {isGeneratingSummary ? (
                      <>
                        <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                        Gerando Resumo...
                      </>
                    ) : (
                      'Gerar Resumo do Debate'
                    )}
                  </button>
                )}
              </div>

              {/* Debate Display */}
              <DebateDisplay
                debate={debate}
                onChooseSide={handleChooseSide}
                userSide={userSide}
                onUserIntervention={handleUserIntervention}
                isProcessingIntervention={isProcessingIntervention}
                userInterventions={userInterventions}
              />

              {/* Debate Summary */}
              {debateSummary && (
                <div className="mt-12">
                  <DebateSummary summary={debateSummary} />
                </div>
              )}
            </motion.div>
          )}

          {/* Loading State */}
          {isGenerating && (
            <div className="text-center py-20">
              <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/20 to-[#A7C7E7]/20 p-12 max-w-md mx-auto">
                <div className="clay-loader mx-auto mb-6"></div>
                <Swords className="w-12 h-12 text-[#A888B5] mx-auto mb-4 opacity-50" />
                <p className="text-gray-700 text-lg font-medium mb-2">Preparando o debate...</p>
                <p className="text-gray-600 text-sm">Os filósofos estão organizando seus argumentos</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}