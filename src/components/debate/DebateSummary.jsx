import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Award, Users, TrendingUp } from 'lucide-react';

export default function DebateSummary({ summary }) {
  if (!summary) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Main Summary */}
      <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/30 to-[#A7C7E7]/30 p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="clay-icon-small bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8]">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800">Resumo do Debate</h2>
        </div>
        <p className="text-gray-700 leading-relaxed text-lg whitespace-pre-line">
          {summary.overview}
        </p>
      </div>

      {/* Key Points Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Philosopher 1 Key Points */}
        <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/20 to-[#D4A5D8]/20 p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="clay-icon-small bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8]">
              <Award className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-800">
              Argumentos Principais - {summary.philosopher1Name}
            </h3>
          </div>
          <ul className="space-y-3">
            {summary.philosopher1KeyPoints?.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="clay-bullet bg-[#E0BBE4] flex-shrink-0"></span>
                <span className="text-gray-700">{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Philosopher 2 Key Points */}
        <div className="clay-card bg-gradient-to-br from-[#A7C7E7]/20 to-[#89CFF0]/20 p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="clay-icon-small bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0]">
              <Award className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-800">
              Argumentos Principais - {summary.philosopher2Name}
            </h3>
          </div>
          <ul className="space-y-3">
            {summary.philosopher2KeyPoints?.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="clay-bullet bg-[#A7C7E7] flex-shrink-0"></span>
                <span className="text-gray-700">{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Areas of Agreement and Disagreement */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="clay-card bg-gradient-to-br from-[#B4E7CE]/20 to-[#9FD8C3]/20 p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="clay-icon-small bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3]">
              <Users className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-800">Pontos de Acordo</h3>
          </div>
          <p className="text-gray-700 leading-relaxed">{summary.areasOfAgreement}</p>
        </div>

        <div className="clay-card bg-gradient-to-br from-[#FFD1DC]/20 to-[#FFC0CB]/20 p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="clay-icon-small bg-gradient-to-br from-[#FFD1DC] to-[#E0BBE4]">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-800">Principais Divergências</h3>
          </div>
          <p className="text-gray-700 leading-relaxed">{summary.keyDisagreements}</p>
        </div>
      </div>

      {/* Philosophical Impact */}
      {summary.philosophicalImpact && (
        <div className="clay-card bg-gradient-to-br from-white/50 to-white/30 p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-3">Impacto Filosófico</h3>
          <p className="text-gray-700 leading-relaxed">{summary.philosophicalImpact}</p>
        </div>
      )}

      {/* User Contribution Impact (if user intervened) */}
      {summary.userContribution && (
        <div className="clay-card bg-gradient-to-br from-[#B4E7CE]/30 to-[#A7C7E7]/30 p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-3">Impacto da Sua Participação</h3>
          <p className="text-gray-700 leading-relaxed">{summary.userContribution}</p>
        </div>
      )}
    </motion.div>
  );
}