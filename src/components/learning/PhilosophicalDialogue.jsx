import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { MessageCircle, Play, Download, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const famousPhilosophers = [
  'Sócrates', 'Platão', 'Aristóteles', 'Descartes', 'Kant',
  'Hegel', 'Nietzsche', 'Sartre', 'Heidegger', 'Foucault',
  'Simone de Beauvoir', 'Hannah Arendt', 'John Rawls', 'Martha Nussbaum'
];

const dialogueTopics = [
  'O significado da vida',
  'Liberdade vs Determinismo',
  'A natureza da realidade',
  'Ética na era digital',
  'Justiça social',
  'A relação mente-corpo',
  'O papel da tecnologia',
  'Felicidade e bem-estar',
  'Verdade e conhecimento',
  'Arte e beleza'
];

export default function PhilosophicalDialogue() {
  const [philosopher1, setPhilosopher1] = useState('');
  const [philosopher2, setPhilosopher2] = useState('');
  const [topic, setTopic] = useState('');
  const [customTopic, setCustomTopic] = useState('');
  const [dialogue, setDialogue] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateDialogue = async () => {
    if (!philosopher1 || !philosopher2) {
      alert('Selecione dois filósofos');
      return;
    }

    if (!topic && !customTopic) {
      alert('Selecione ou digite um tópico');
      return;
    }

    if (philosopher1 === philosopher2) {
      alert('Selecione filósofos diferentes');
      return;
    }

    setIsGenerating(true);
    setDialogue(null);

    try {
      const dialogueTopic = customTopic || topic;
      const prompt = `Crie um diálogo filosófico em português brasileiro entre ${philosopher1} e ${philosopher2} discutindo: "${dialogueTopic}"

O diálogo deve:
1. Ter 8-10 trocas de falas (cada filósofo fala 4-5 vezes)
2. Refletir autenticamente o pensamento e estilo de cada filósofo
3. Ser profundo mas acessível
4. Incluir:
   - Uma introdução contextualizando o encontro
   - Desenvolvimento progressivo das ideias
   - Momentos de concordância e discordância
   - Uma conclusão que sintetize os pontos principais
5. Cada fala deve ter 3-5 frases

Os filósofos devem:
- Usar vocabulário e conceitos característicos
- Fazer referências a suas obras quando relevante
- Demonstrar respeito mútuo enquanto mantêm suas posições
- Construir sobre os argumentos um do outro`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            introduction: { type: "string" },
            exchanges: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  speaker: { type: "string" },
                  text: { type: "string" },
                  keyPoint: { type: "string" }
                }
              }
            },
            conclusion: { type: "string" },
            keyTakeaways: { type: "array", items: { type: "string" } }
          }
        }
      });

      setDialogue(response);
    } catch (error) {
      console.error('Erro ao gerar diálogo:', error);
      alert('Ocorreu um erro ao gerar o diálogo. Tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadDialogue = () => {
    if (!dialogue) return;

    let text = `${dialogue.title}\n\n`;
    text += `${dialogue.introduction}\n\n`;
    text += `═══════════════════════════════════════\n\n`;
    
    dialogue.exchanges.forEach((exchange, idx) => {
      text += `${exchange.speaker}:\n${exchange.text}\n\n`;
    });

    text += `═══════════════════════════════════════\n\n`;
    text += `CONCLUSÃO:\n${dialogue.conclusion}\n\n`;
    text += `PRINCIPAIS PONTOS:\n`;
    dialogue.keyTakeaways.forEach((point, idx) => {
      text += `${idx + 1}. ${point}\n`;
    });

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dialogo-${philosopher1}-${philosopher2}.txt`.toLowerCase().replace(/\s+/g, '-');
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetDialogue = () => {
    setDialogue(null);
    setPhilosopher1('');
    setPhilosopher2('');
    setTopic('');
    setCustomTopic('');
  };

  if (dialogue) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-6"
      >
        {/* Dialogue Header */}
        <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/30 to-[#A7C7E7]/30 p-8 text-center relative">
          <div className="absolute top-4 right-4 flex gap-2">
            <button
              onClick={downloadDialogue}
              className="clay-button px-4 py-2 bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white rounded-[12px] hover:scale-105 transition-transform text-sm flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Baixar
            </button>
            <button
              onClick={resetDialogue}
              className="clay-button px-4 py-2 bg-white/60 text-gray-700 rounded-[12px] hover:scale-105 transition-transform text-sm"
            >
              Novo
            </button>
          </div>

          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="clay-icon-small bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8]">
              <Users className="w-5 h-5 text-white" />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-3">{dialogue.title}</h2>
          <div className="flex justify-center gap-4 text-gray-600">
            <span className="clay-tag px-4 py-2 bg-white/60 rounded-[12px]">{philosopher1}</span>
            <span className="text-2xl">💬</span>
            <span className="clay-tag px-4 py-2 bg-white/60 rounded-[12px]">{philosopher2}</span>
          </div>
        </div>

        {/* Introduction */}
        <div className="clay-card bg-gradient-to-br from-[#B4E7CE]/20 to-[#9FD8C3]/20 p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-3">Contexto</h3>
          <p className="text-gray-700 leading-relaxed">{dialogue.introduction}</p>
        </div>

        {/* Dialogue Exchanges */}
        <div className="space-y-4">
          {dialogue.exchanges.map((exchange, idx) => {
            const isFirstPhilosopher = exchange.speaker === philosopher1;
            
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: isFirstPhilosopher ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className={`flex ${isFirstPhilosopher ? 'justify-start' : 'justify-end'}`}
              >
                <div className={`max-w-3xl ${isFirstPhilosopher ? 'mr-auto' : 'ml-auto'}`}>
                  <div className={`clay-card p-6 ${
                    isFirstPhilosopher
                      ? 'bg-gradient-to-br from-[#E0BBE4]/20 to-[#D4A5D8]/20'
                      : 'bg-gradient-to-br from-[#A7C7E7]/20 to-[#89CFF0]/20'
                  }`}>
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`clay-icon-small ${
                        isFirstPhilosopher
                          ? 'bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8]'
                          : 'bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0]'
                      }`}>
                        <MessageCircle className="w-4 h-4 text-white" />
                      </div>
                      <span className="font-bold text-gray-800">{exchange.speaker}</span>
                    </div>
                    <p className="text-gray-700 leading-relaxed mb-3">{exchange.text}</p>
                    {exchange.keyPoint && (
                      <div className="clay-card bg-white/50 p-3 rounded-[12px]">
                        <p className="text-xs text-gray-600">
                          <strong>Ponto-chave:</strong> {exchange.keyPoint}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Conclusion */}
        <div className="clay-card bg-gradient-to-br from-[#FFD1DC]/20 to-[#E0BBE4]/20 p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-3">Conclusão</h3>
          <p className="text-gray-700 leading-relaxed mb-4">{dialogue.conclusion}</p>
          
          <h4 className="font-bold text-gray-800 mb-3">Principais Pontos:</h4>
          <ul className="space-y-2">
            {dialogue.keyTakeaways.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="clay-bullet bg-[#E0BBE4]"></span>
                <span className="text-gray-700 flex-1">{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Setup Form */}
      <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/20 to-[#FFD1DC]/20 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="clay-icon-small bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8]">
            <MessageCircle className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-2xl font-bold text-gray-800">Diálogo Filosófico IA</h3>
        </div>

        <div className="space-y-5">
          {/* Philosopher Selection */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Primeiro Filósofo
              </label>
              <select
                value={philosopher1}
                onChange={(e) => setPhilosopher1(e.target.value)}
                className="w-full clay-inset bg-white/60 px-4 py-3 rounded-[16px] text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#E0BBE4]/50"
              >
                <option value="">Selecione</option>
                {famousPhilosophers.map(phil => (
                  <option key={phil} value={phil}>{phil}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Segundo Filósofo
              </label>
              <select
                value={philosopher2}
                onChange={(e) => setPhilosopher2(e.target.value)}
                className="w-full clay-inset bg-white/60 px-4 py-3 rounded-[16px] text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#A7C7E7]/50"
              >
                <option value="">Selecione</option>
                {famousPhilosophers.map(phil => (
                  <option key={phil} value={phil}>{phil}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Topic Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Tópico de Discussão
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-3">
              {dialogueTopics.map(t => (
                <button
                  key={t}
                  onClick={() => {setTopic(t); setCustomTopic('');}}
                  className={`clay-card p-3 text-sm text-center transition-all ${
                    topic === t
                      ? 'bg-gradient-to-br from-[#B4E7CE]/40 to-[#9FD8C3]/40 ring-2 ring-[#B4E7CE]'
                      : 'bg-white/40 hover:scale-[1.02]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={customTopic}
              onChange={(e) => {setCustomTopic(e.target.value); setTopic('');}}
              placeholder="Ou digite um tópico personalizado..."
              className="w-full clay-inset bg-white/60 px-4 py-3 rounded-[16px] text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#B4E7CE]/50"
            />
          </div>

          {/* Generate Button */}
          <button
            onClick={generateDialogue}
            disabled={isGenerating || !philosopher1 || !philosopher2 || (!topic && !customTopic)}
            className="w-full clay-button px-6 py-4 bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white font-semibold rounded-[16px] hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <>
                <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                Criando diálogo...
              </>
            ) : (
              <>
                <Play className="w-5 h-5" />
                Gerar Diálogo Filosófico
              </>
            )}
          </button>
        </div>
      </div>

      {/* Info Card */}
      <div className="clay-card bg-gradient-to-br from-white/40 to-white/20 p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-3">💬 Como Funciona?</h3>
        <p className="text-gray-600 text-sm leading-relaxed">
          Selecione dois filósofos de diferentes épocas ou tradições e escolha um tópico. 
          A IA criará um diálogo autêntico onde cada filósofo argumenta a partir de sua 
          perspectiva filosófica real, criando um encontro intelectual único através do tempo.
        </p>
      </div>
    </div>
  );
}