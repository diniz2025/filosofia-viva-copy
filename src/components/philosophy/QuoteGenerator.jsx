import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Sparkles, Heart, Save, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import NarrationButton from '@/components/audio/NarrationButton';

const themes = [
  'Amor e Relacionamentos',
  'Conhecimento e Sabedoria',
  'Liberdade e Autonomia',
  'Ética e Moral',
  'Felicidade e Bem-estar',
  'Existência e Propósito',
  'Justiça e Sociedade',
  'Tempo e Mortalidade',
  'Consciência e Mente',
  'Arte e Beleza'
];

const philosophers = [
  'Sócrates',
  'Platão',
  'Aristóteles',
  'Sêneca',
  'Marco Aurélio',
  'Descartes',
  'Kant',
  'Nietzsche',
  'Sartre',
  'Camus'
];

export default function QuoteGenerator({ onQuoteSaved }) {
  const [selectedTheme, setSelectedTheme] = useState('');
  const [selectedPhilosopher, setSelectedPhilosopher] = useState('');
  const [generatedQuote, setGeneratedQuote] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const generateQuote = async () => {
    if (!selectedTheme && !selectedPhilosopher) {
      alert('Selecione um tema ou filósofo para gerar uma citação');
      return;
    }

    setIsGenerating(true);
    setGeneratedQuote(null);

    try {
      let prompt = 'Crie uma citação filosófica original e profunda em português brasileiro';
      
      if (selectedPhilosopher && selectedTheme) {
        prompt += ` no estilo de ${selectedPhilosopher} sobre o tema "${selectedTheme}"`;
      } else if (selectedPhilosopher) {
        prompt += ` no estilo de ${selectedPhilosopher}`;
      } else if (selectedTheme) {
        prompt += ` sobre o tema "${selectedTheme}"`;
      }

      prompt += `. A citação deve ser inspiradora, provocar reflexão e ter entre 15-40 palavras. Forneça também uma breve explicação (2-3 frases) do significado da citação.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            quote: { type: "string" },
            author: { type: "string" },
            explanation: { type: "string" }
          }
        }
      });

      setGeneratedQuote(response);
    } catch (error) {
      console.error('Erro ao gerar citação:', error);
      alert('Ocorreu um erro ao gerar a citação. Tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const saveQuote = async (favorite = false) => {
    if (!generatedQuote) return;

    setIsSaving(true);
    try {
      await base44.entities.Quote.create({
        philosopher: generatedQuote.author,
        text: generatedQuote.quote,
        category: selectedTheme || 'outros',
        is_favorite: favorite
      });

      if (onQuoteSaved) onQuoteSaved();
      
      alert(favorite ? 'Citação salva como favorita!' : 'Citação salva com sucesso!');
    } catch (error) {
      console.error('Erro ao salvar citação:', error);
      alert('Ocorreu um erro ao salvar a citação.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Theme and Philosopher Selection */}
      <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/20 to-[#FFD1DC]/20 p-6">
        <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-[#D4A5D8]" />
          Gerador de Citações Filosóficas
        </h3>
        
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          {/* Theme Selector */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Tema (Opcional)
            </label>
            <select
              value={selectedTheme}
              onChange={(e) => setSelectedTheme(e.target.value)}
              className="w-full clay-inset bg-white/60 px-4 py-3 rounded-[16px] text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#D4A5D8]/50"
            >
              <option value="">Selecione um tema</option>
              {themes.map(theme => (
                <option key={theme} value={theme}>{theme}</option>
              ))}
            </select>
          </div>

          {/* Philosopher Selector */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Estilo do Filósofo (Opcional)
            </label>
            <select
              value={selectedPhilosopher}
              onChange={(e) => setSelectedPhilosopher(e.target.value)}
              className="w-full clay-inset bg-white/60 px-4 py-3 rounded-[16px] text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#A7C7E7]/50"
            >
              <option value="">Selecione um filósofo</option>
              {philosophers.map(phil => (
                <option key={phil} value={phil}>{phil}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={generateQuote}
          disabled={isGenerating}
          className="w-full clay-button px-6 py-4 bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white font-semibold rounded-[16px] hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isGenerating ? (
            <>
              <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
              Gerando sabedoria...
            </>
          ) : (
            <>
              <RefreshCw className="w-5 h-5" />
              Gerar Citação Filosófica
            </>
          )}
        </button>
      </div>

      {/* Generated Quote Display */}
      <AnimatePresence>
        {generatedQuote && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="clay-card bg-gradient-to-br from-[#A7C7E7]/30 to-[#E0BBE4]/30 p-8"
          >
            <div className="text-center mb-6">
              <div className="inline-block clay-icon-small bg-gradient-to-br from-[#FFD1DC] to-[#E0BBE4] mb-4">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              
              <blockquote className="text-2xl md:text-3xl font-medium text-gray-800 italic mb-4 leading-relaxed">
                "{generatedQuote.quote}"
              </blockquote>
              
              <p className="text-lg text-[#A888B5] font-semibold mb-6">
                — {generatedQuote.author}
              </p>

              <div className="clay-card bg-white/40 p-4 rounded-[16px] text-left">
                <p className="text-sm font-semibold text-gray-700 mb-2">Significado:</p>
                <p className="text-gray-600 leading-relaxed">{generatedQuote.explanation}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => saveQuote(false)}
                disabled={isSaving}
                className="clay-button px-6 py-3 bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white font-semibold rounded-[16px] hover:scale-105 transition-transform disabled:opacity-50 flex items-center gap-2"
              >
                <Save className="w-5 h-5" />
                Salvar
              </button>
              
              <button
                onClick={() => saveQuote(true)}
                disabled={isSaving}
                className="clay-button px-6 py-3 bg-gradient-to-br from-[#FFD1DC] to-[#E0BBE4] text-white font-semibold rounded-[16px] hover:scale-105 transition-transform disabled:opacity-50 flex items-center gap-2"
              >
                <Heart className="w-5 h-5" />
                Favoritar
              </button>

              <NarrationButton
                text={`"${generatedQuote.quote}" — ${generatedQuote.author}. ${generatedQuote.explanation || ''}`}
                className="clay-button px-6 py-3 bg-white/70 text-gray-700 font-semibold rounded-[16px] hover:scale-105 transition-transform flex items-center gap-2"
                iconClass="w-5 h-5"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}