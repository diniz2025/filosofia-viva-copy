import React from 'react';
import { Quote, Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import AudioModeBar from '@/components/audio/AudioModeBar';

const inspirationalQuotes = [
  {
    text: "Conhece-te a ti mesmo",
    author: "Sócrates",
    color: "from-[#E0BBE4]/30 to-[#FFD1DC]/30"
  },
  {
    text: "Penso, logo existo",
    author: "René Descartes",
    color: "from-[#B4E7CE]/30 to-[#A7C7E7]/30"
  },
  {
    text: "O homem é condenado a ser livre",
    author: "Jean-Paul Sartre",
    color: "from-[#A7C7E7]/30 to-[#E0BBE4]/30"
  },
  {
    text: "A vida não examinada não vale a pena ser vivida",
    author: "Sócrates",
    color: "from-[#FFD1DC]/30 to-[#B4E7CE]/30"
  }
];

export default function QuoteCard() {
  return (
    <div className="space-y-6">
      <AudioModeBar items={inspirationalQuotes.map((q) => ({ text: `"${q.text}" — ${q.author}` }))} />
      <div className="grid sm:grid-cols-2 gap-6">
      {inspirationalQuotes.map((quote, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: idx * 0.1 }}
          className={`clay-card bg-gradient-to-br ${quote.color} p-6 text-center`}
        >
          <Quote className="w-8 h-8 text-[#A888B5] mx-auto mb-4" />
          <blockquote className="text-xl font-medium text-gray-800 mb-3 italic">
            "{quote.text}"
          </blockquote>
          <p className="text-[#A888B5] font-semibold">— {quote.author}</p>
          <button className="mt-4 clay-icon-small bg-[#FFD1DC] hover:scale-110 transition-transform mx-auto">
            <Heart className="w-4 h-4 text-white" />
          </button>
        </motion.div>
      ))}
      </div>
    </div>
  );
}