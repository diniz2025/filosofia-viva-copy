import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { FileText, Sparkles, Download, Copy, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const summaryLengths = [
  { id: 'concise', name: 'Conciso', description: '2-3 parágrafos' },
  { id: 'moderate', name: 'Moderado', description: '4-6 parágrafos' },
  { id: 'detailed', name: 'Detalhado', description: '7-10 parágrafos com análise' }
];

export default function TextSummarizer() {
  const [inputText, setInputText] = useState('');
  const [selectedLength, setSelectedLength] = useState('moderate');
  const [summary, setSummary] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const generateSummary = async () => {
    if (!inputText.trim()) {
      alert('Por favor, insira um texto para resumir');
      return;
    }

    if (inputText.length < 200) {
      alert('O texto é muito curto. Insira pelo menos 200 caracteres.');
      return;
    }

    setIsGenerating(true);
    setSummary(null);

    try {
      const lengthInstructions = {
        concise: '2-3 parágrafos curtos, focando nos pontos mais essenciais',
        moderate: '4-6 parágrafos, com os principais argumentos e ideias',
        detailed: '7-10 parágrafos detalhados, incluindo análise crítica e contexto histórico'
      };

      const prompt = `Resuma o seguinte texto filosófico em português brasileiro, criando ${lengthInstructions[selectedLength]}:

${inputText}

O resumo deve incluir:
1. Resumo Geral: Visão geral do texto
2. Argumentos Principais: Os pontos centrais apresentados
3. Conceitos-Chave: Ideias filosóficas importantes
${selectedLength === 'detailed' ? '4. Análise Crítica: Avaliação e contexto histórico\n5. Implicações: Relevância e impacto' : ''}

O texto deve ser claro, acessível e manter a profundidade filosófica original.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            overview: { type: "string" },
            mainArguments: { type: "string" },
            keyConcepts: { type: "array", items: { type: "string" } },
            criticalAnalysis: { type: "string" },
            implications: { type: "string" },
            estimatedReadingTime: { type: "string" }
          }
        }
      });

      setSummary(response);
    } catch (error) {
      console.error('Erro ao gerar resumo:', error);
      alert('Ocorreu um erro ao gerar o resumo. Tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    const fullText = `${summary.title}\n\n${summary.overview}\n\nArgumentos Principais:\n${summary.mainArguments}\n\nConceitos-Chave:\n${summary.keyConcepts.join(', ')}${summary.criticalAnalysis ? `\n\nAnálise Crítica:\n${summary.criticalAnalysis}` : ''}${summary.implications ? `\n\nImplicações:\n${summary.implications}` : ''}`;
    
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadSummary = () => {
    const fullText = `${summary.title}\n\n${summary.overview}\n\nArgumentos Principais:\n${summary.mainArguments}\n\nConceitos-Chave:\n${summary.keyConcepts.join(', ')}${summary.criticalAnalysis ? `\n\nAnálise Crítica:\n${summary.criticalAnalysis}` : ''}${summary.implications ? `\n\nImplicações:\n${summary.implications}` : ''}`;
    
    const blob = new Blob([fullText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'resumo-filosofico.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Input Form */}
      <div className="clay-card bg-gradient-to-br from-[#A7C7E7]/20 to-[#E0BBE4]/20 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="clay-icon-small bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0]">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-2xl font-bold text-gray-800">Resumidor de Textos Filosóficos</h3>
        </div>

        <div className="space-y-4">
          {/* Text Input */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Cole o texto filosófico que deseja resumir
            </label>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Cole aqui trechos de livros, artigos ou ensaios filosóficos. Quanto mais longo o texto, mais útil será o resumo..."
              className="w-full clay-inset bg-white/60 px-4 py-3 rounded-[16px] text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#A7C7E7]/50 min-h-[200px] resize-y"
            />
            <p className="text-xs text-gray-500 mt-2">
              {inputText.length} caracteres {inputText.length >= 200 ? '✓' : '(mínimo 200)'}
            </p>
          </div>

          {/* Summary Length */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Nível de Detalhe do Resumo
            </label>
            <div className="grid grid-cols-3 gap-3">
              {summaryLengths.map(length => (
                <button
                  key={length.id}
                  onClick={() => setSelectedLength(length.id)}
                  className={`clay-card p-4 text-center transition-all ${
                    selectedLength === length.id
                      ? 'bg-gradient-to-br from-[#B4E7CE]/40 to-[#9FD8C3]/40 ring-2 ring-[#B4E7CE]'
                      : 'bg-white/40 hover:scale-[1.02]'
                  }`}
                >
                  <p className="font-bold text-gray-800 text-sm mb-1">{length.name}</p>
                  <p className="text-xs text-gray-600">{length.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={generateSummary}
            disabled={isGenerating || inputText.length < 200}
            className="w-full clay-button px-6 py-4 bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0] text-white font-semibold rounded-[16px] hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <>
                <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                Gerando resumo...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Gerar Resumo Inteligente
              </>
            )}
          </button>
        </div>
      </div>

      {/* Generated Summary */}
      <AnimatePresence>
        {summary && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            {/* Summary Header */}
            <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/30 to-[#FFD1DC]/30 p-6 text-center">
              <h2 className="text-3xl font-bold text-gray-800 mb-3">{summary.title}</h2>
              {summary.estimatedReadingTime && (
                <p className="text-sm text-gray-600">
                  ⏱️ Tempo de leitura estimado: {summary.estimatedReadingTime}
                </p>
              )}
              
              <div className="flex justify-center gap-3 mt-4">
                <button
                  onClick={copyToClipboard}
                  className="clay-button px-5 py-2 bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white rounded-[14px] hover:scale-105 transition-transform flex items-center gap-2 text-sm"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copiado!' : 'Copiar'}
                </button>
                
                <button
                  onClick={downloadSummary}
                  className="clay-button px-5 py-2 bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0] text-white rounded-[14px] hover:scale-105 transition-transform flex items-center gap-2 text-sm"
                >
                  <Download className="w-4 h-4" />
                  Baixar
                </button>
              </div>
            </div>

            {/* Overview */}
            <div className="clay-card bg-gradient-to-br from-[#B4E7CE]/20 to-[#A7C7E7]/20 p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-3">Visão Geral</h3>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">{summary.overview}</p>
            </div>

            {/* Main Arguments */}
            <div className="clay-card bg-gradient-to-br from-[#A7C7E7]/20 to-[#E0BBE4]/20 p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-3">Argumentos Principais</h3>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">{summary.mainArguments}</p>
            </div>

            {/* Key Concepts */}
            {summary.keyConcepts && summary.keyConcepts.length > 0 && (
              <div className="clay-card bg-gradient-to-br from-[#FFD1DC]/20 to-[#E0BBE4]/20 p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Conceitos-Chave</h3>
                <div className="flex flex-wrap gap-2">
                  {summary.keyConcepts.map((concept, idx) => (
                    <span
                      key={idx}
                      className="clay-tag px-4 py-2 bg-white/50 rounded-[12px] text-sm text-gray-700"
                    >
                      {concept}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Critical Analysis */}
            {summary.criticalAnalysis && (
              <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/20 to-[#D4A5D8]/20 p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-3">Análise Crítica</h3>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">{summary.criticalAnalysis}</p>
              </div>
            )}

            {/* Implications */}
            {summary.implications && (
              <div className="clay-card bg-gradient-to-br from-white/50 to-white/30 p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-3">Implicações e Relevância</h3>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">{summary.implications}</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}