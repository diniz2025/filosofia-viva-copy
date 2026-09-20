import React, { useState } from 'react';
import { Send, MessageCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function UserIntervention({ 
  onSubmit, 
  onCancel,
  isSubmitting,
  userSide,
  roundNumber 
}) {
  const [intervention, setIntervention] = useState('');

  const handleSubmit = () => {
    if (intervention.trim()) {
      onSubmit(intervention.trim());
      setIntervention('');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="clay-card bg-gradient-to-br from-[#B4E7CE]/30 to-[#A7C7E7]/30 p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="clay-icon-small bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3]">
            <MessageCircle className="w-4 h-4 text-white" />
          </div>
          <h3 className="text-xl font-bold text-gray-800">Sua Intervenção</h3>
        </div>
        <button
          onClick={onCancel}
          className="clay-icon-small bg-white/60 hover:bg-red-100 transition-all"
        >
          <X className="w-4 h-4 text-gray-600" />
        </button>
      </div>

      <div className="mb-4">
        <p className="text-sm text-gray-600 mb-2">
          Você está apoiando <span className="font-bold text-[#D4A5D8]">{userSide}</span> na Rodada {roundNumber}
        </p>
      </div>

      <textarea
        value={intervention}
        onChange={(e) => setIntervention(e.target.value)}
        placeholder="Digite seu argumento ou contra-argumento..."
        className="w-full clay-inset bg-white/60 px-4 py-3 rounded-[16px] text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#B4E7CE]/50 min-h-[120px] resize-y"
        disabled={isSubmitting}
      />

      <div className="flex gap-3 mt-4">
        <button
          onClick={handleSubmit}
          disabled={!intervention.trim() || isSubmitting}
          className="flex-1 clay-button px-6 py-3 bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white font-semibold rounded-[16px] hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
              Processando...
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              Enviar Intervenção
            </>
          )}
        </button>
      </div>

      <p className="text-xs text-gray-500 mt-3">
        Sua intervenção será considerada pelos filósofos nas próximas rodadas
      </p>
    </motion.div>
  );
}