import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, ThumbsUp, Eye, ChevronDown, ChevronUp, UserPlus, User } from 'lucide-react';
import UserIntervention from './UserIntervention';

export default function DebateDisplay({ 
  debate, 
  onChooseSide,
  userSide,
  onUserIntervention,
  isProcessingIntervention,
  userInterventions = []
}) {
  const [expandedRounds, setExpandedRounds] = useState(new Set([0]));
  const [showInterventionForm, setShowInterventionForm] = useState(false);
  const [interventionRound, setInterventionRound] = useState(null);

  const toggleRound = (index) => {
    setExpandedRounds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const handleInterventionRequest = (roundIndex) => {
    setInterventionRound(roundIndex);
    setShowInterventionForm(true);
  };

  const handleInterventionSubmit = (intervention) => {
    onUserIntervention(intervention, interventionRound);
    setShowInterventionForm(false);
    setInterventionRound(null);
  };

  const handleInterventionCancel = () => {
    setShowInterventionForm(false);
    setInterventionRound(null);
  };

  return (
    <div className="space-y-8">
      {/* Debate Header */}
      <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/30 to-[#A7C7E7]/30 p-8 text-center">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">{debate.topic}</h2>
        <p className="text-gray-600 mb-6">{debate.description}</p>
        
        <div className="flex flex-wrap justify-center gap-4">
          <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/40 to-[#D4A5D8]/40 px-6 py-3">
            <p className="text-sm text-gray-600 mb-1">Defendendo</p>
            <p className="font-bold text-gray-800 text-lg">{debate.philosopher1}</p>
            {debate.style1 && (
              <p className="text-xs text-[#A888B5] mt-1">Estilo: {debate.style1}</p>
            )}
          </div>
          
          <div className="flex items-center">
            <div className="clay-icon-small bg-gradient-to-br from-[#FFD1DC] to-[#FFC0CB]">
              <span className="text-white font-bold text-sm">VS</span>
            </div>
          </div>
          
          <div className="clay-card bg-gradient-to-br from-[#A7C7E7]/40 to-[#89CFF0]/40 px-6 py-3">
            <p className="text-sm text-gray-600 mb-1">Defendendo</p>
            <p className="font-bold text-gray-800 text-lg">{debate.philosopher2}</p>
            {debate.style2 && (
              <p className="text-xs text-[#A888B5] mt-1">Estilo: {debate.style2}</p>
            )}
          </div>
        </div>
      </div>

      {/* Choose Your Side */}
      {!userSide && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="clay-card bg-gradient-to-br from-[#FFD1DC]/20 to-[#E0BBE4]/20 p-6 text-center"
        >
          <h3 className="text-xl font-bold text-gray-800 mb-4">Escolha Seu Lado ou Apenas Observe</h3>
          <p className="text-sm text-gray-600 mb-4">
            Ao escolher um lado, você poderá intervir no debate com seus próprios argumentos!
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => onChooseSide(debate.philosopher1)}
              className="clay-button px-6 py-3 bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white rounded-[16px] hover:scale-105 transition-transform font-semibold flex items-center gap-2"
            >
              <ThumbsUp className="w-5 h-5" />
              Apoiar {debate.philosopher1}
            </button>
            
            <button
              onClick={() => onChooseSide('observe')}
              className="clay-pill px-6 py-3 bg-white/60 text-gray-700 rounded-[16px] hover:scale-105 transition-all font-semibold flex items-center gap-2"
            >
              <Eye className="w-5 h-5" />
              Apenas Observar
            </button>
            
            <button
              onClick={() => onChooseSide(debate.philosopher2)}
              className="clay-button px-6 py-3 bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0] text-white rounded-[16px] hover:scale-105 transition-transform font-semibold flex items-center gap-2"
            >
              <ThumbsUp className="w-5 h-5" />
              Apoiar {debate.philosopher2}
            </button>
          </div>
        </motion.div>
      )}

      {/* User Side Selection Confirmation */}
      {userSide && userSide !== 'observe' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="clay-card bg-gradient-to-br from-[#B4E7CE]/30 to-[#9FD8C3]/30 p-4 text-center"
        >
          <p className="text-gray-700">
            Você está apoiando <span className="font-bold text-gray-800">{userSide}</span>
            {' '}- Você pode intervir em qualquer rodada!
          </p>
        </motion.div>
      )}

      {/* User Intervention Form */}
      <AnimatePresence>
        {showInterventionForm && (
          <UserIntervention
            onSubmit={handleInterventionSubmit}
            onCancel={handleInterventionCancel}
            isSubmitting={isProcessingIntervention}
            userSide={userSide}
            roundNumber={interventionRound + 1}
          />
        )}
      </AnimatePresence>

      {/* Debate Rounds */}
      <div className="space-y-6">
        {debate.rounds.map((round, index) => {
          const userInterventionForRound = userInterventions.find(i => i.round === index);
          
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.2 }}
            >
              {/* Round Header */}
              <button
                onClick={() => toggleRound(index)}
                className="w-full clay-card bg-gradient-to-r from-[#FFD1DC]/20 to-[#E0BBE4]/20 p-4 flex items-center justify-between hover:scale-[1.01] transition-transform"
              >
                <div className="flex items-center gap-3">
                  <div className="clay-icon-small bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8]">
                    <MessageCircle className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-bold text-gray-800 text-lg">Rodada {index + 1}</span>
                  {userInterventionForRound && (
                    <span className="clay-tag px-2 py-1 bg-gradient-to-br from-[#B4E7CE]/40 to-[#9FD8C3]/40 text-xs text-gray-700 rounded-[8px]">
                      <User className="w-3 h-3 inline mr-1" />
                      Sua participação
                    </span>
                  )}
                </div>
                {expandedRounds.has(index) ? (
                  <ChevronUp className="w-5 h-5 text-gray-600" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-600" />
                )}
              </button>

              {/* Round Content */}
              <AnimatePresence>
                {expandedRounds.has(index) && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-4 mt-4"
                  >
                    <div className="grid md:grid-cols-2 gap-6">
                      {/* Philosopher 1 Argument */}
                      <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/20 to-[#D4A5D8]/20 p-6">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="clay-icon-small bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8]">
                            <span className="text-white font-bold text-xs">1</span>
                          </div>
                          <h4 className="font-bold text-gray-800">{debate.philosopher1}</h4>
                        </div>
                        <p className="text-gray-700 leading-relaxed">{round.argument1}</p>
                      </div>

                      {/* Philosopher 2 Argument */}
                      <div className="clay-card bg-gradient-to-br from-[#A7C7E7]/20 to-[#89CFF0]/20 p-6">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="clay-icon-small bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0]">
                            <span className="text-white font-bold text-xs">2</span>
                          </div>
                          <h4 className="font-bold text-gray-800">{debate.philosopher2}</h4>
                        </div>
                        <p className="text-gray-700 leading-relaxed">{round.argument2}</p>
                      </div>
                    </div>

                    {/* User Intervention Display */}
                    {userInterventionForRound && (
                      <div className="clay-card bg-gradient-to-br from-[#B4E7CE]/30 to-[#9FD8C3]/30 p-6">
                        <div className="flex items-center gap-2 mb-3">
                          <div className="clay-icon-small bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3]">
                            <User className="w-4 h-4 text-white" />
                          </div>
                          <h4 className="font-bold text-gray-800">Sua Intervenção</h4>
                        </div>
                        <p className="text-gray-700 leading-relaxed italic">
                          "{userInterventionForRound.text}"
                        </p>
                      </div>
                    )}

                    {/* Intervene Button */}
                    {userSide && userSide !== 'observe' && !userInterventionForRound && !showInterventionForm && (
                      <div className="text-center">
                        <button
                          onClick={() => handleInterventionRequest(index)}
                          className="clay-pill px-6 py-3 bg-gradient-to-br from-[#B4E7CE]/60 to-[#9FD8C3]/60 text-gray-800 rounded-[16px] hover:scale-105 transition-all font-semibold flex items-center gap-2 mx-auto"
                        >
                          <UserPlus className="w-5 h-5" />
                          Intervir Nesta Rodada
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Conclusion */}
      {debate.conclusion && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="clay-card bg-gradient-to-br from-[#B4E7CE]/30 to-[#A7C7E7]/30 p-8"
        >
          <h3 className="text-2xl font-bold text-gray-800 mb-4 text-center">Conclusão</h3>
          <p className="text-gray-700 leading-relaxed text-center max-w-3xl mx-auto">
            {debate.conclusion}
          </p>
        </motion.div>
      )}
    </div>
  );
}