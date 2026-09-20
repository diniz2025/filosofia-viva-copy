import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { User, Heart, Lightbulb, BookOpen, ArrowLeft, FileText, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import FavoritePhilosophers from '../components/profile/FavoritePhilosophers';
import FavoriteConcepts from '../components/profile/FavoriteConcepts';
import SavedEssays from '../components/profile/SavedEssays';
import MonthlyEvolution from '../components/profile/MonthlyEvolution';

export default function Profile() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('philosophers');
  const [user, setUser] = useState(null);

  // Fetch current user
  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  // Fetch stats
  const { data: favoritePhilosophers = [] } = useQuery({
    queryKey: ['favoritePhilosophers'],
    queryFn: () => base44.entities.FavoritePhilosopher.list(),
  });

  const { data: favoriteConcepts = [] } = useQuery({
    queryKey: ['favoriteConcepts'],
    queryFn: () => base44.entities.FavoriteConcept.list(),
  });

  const { data: savedQuotes = [] } = useQuery({
    queryKey: ['quotes'],
    queryFn: () => base44.entities.Quote.list(),
  });

  const { data: savedEssays = [] } = useQuery({
    queryKey: ['savedEssays'],
    queryFn: () => base44.entities.SavedEssay.list(),
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F0F6] via-[#E8F5F0] to-[#EBF4FB] relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="fixed top-20 left-10 w-64 h-64 bg-[#E0BBE4]/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="fixed bottom-20 right-10 w-80 h-80 bg-[#B4E7CE]/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>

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
                <User className="w-8 h-8 text-white" />
              </div>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-4">
              Meu Perfil<span className="text-[#D4A5D8]">.</span>
            </h1>
            {user && (
              <p className="text-xl text-gray-600 font-medium">
                Bem-vindo, {user.full_name || user.email}
              </p>
            )}
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="clay-card bg-gradient-to-br from-[#E0BBE4]/20 to-[#D4A5D8]/20 p-6 text-center"
            >
              <User className="w-10 h-10 text-[#A888B5] mx-auto mb-3" />
              <div className="text-3xl font-bold text-gray-800 mb-1">{favoritePhilosophers.length}</div>
              <p className="text-gray-600">Filósofos Favoritos</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="clay-card bg-gradient-to-br from-[#B4E7CE]/20 to-[#9FD8C3]/20 p-6 text-center"
            >
              <Lightbulb className="w-10 h-10 text-[#7A9B7F] mx-auto mb-3" />
              <div className="text-3xl font-bold text-gray-800 mb-1">{favoriteConcepts.length}</div>
              <p className="text-gray-600">Conceitos Salvos</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="clay-card bg-gradient-to-br from-[#FFD1DC]/20 to-[#E0BBE4]/20 p-6 text-center"
            >
              <Heart className="w-10 h-10 text-[#D97373] mx-auto mb-3" />
              <div className="text-3xl font-bold text-gray-800 mb-1">{savedQuotes.length}</div>
              <p className="text-gray-600">Citações Salvas</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="clay-card bg-gradient-to-br from-[#A7C7E7]/20 to-[#89CFF0]/20 p-6 text-center"
            >
              <FileText className="w-10 h-10 text-[#5B7C99] mx-auto mb-3" />
              <div className="text-3xl font-bold text-gray-800 mb-1">{savedEssays.length}</div>
              <p className="text-gray-600">Ensaios Salvos</p>
            </motion.div>
          </div>

          {/* Tabs */}
          <div className="flex justify-center gap-3 mb-8">
            <button
              onClick={() => setActiveTab('philosophers')}
              className={`clay-pill px-5 py-3 rounded-[16px] font-semibold transition-all ${
                activeTab === 'philosophers'
                  ? 'bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white'
                  : 'bg-white/60 text-gray-700'
              }`}
            >
              <User className="w-5 h-5 inline mr-2" />
              Filósofos
            </button>
            <button
              onClick={() => setActiveTab('concepts')}
              className={`clay-pill px-5 py-3 rounded-[16px] font-semibold transition-all ${
                activeTab === 'concepts'
                  ? 'bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white'
                  : 'bg-white/60 text-gray-700'
              }`}
            >
              <Lightbulb className="w-5 h-5 inline mr-2" />
              Conceitos
            </button>
            <button
              onClick={() => setActiveTab('quotes')}
              className={`clay-pill px-5 py-3 rounded-[16px] font-semibold transition-all ${
                activeTab === 'quotes'
                  ? 'bg-gradient-to-br from-[#FFD1DC] to-[#E0BBE4] text-white'
                  : 'bg-white/60 text-gray-700'
              }`}
            >
              <BookOpen className="w-5 h-5 inline mr-2" />
              Citações
            </button>
            <button
              onClick={() => setActiveTab('essays')}
              className={`clay-pill px-5 py-3 rounded-[16px] font-semibold transition-all ${
                activeTab === 'essays'
                  ? 'bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0] text-white'
                  : 'bg-white/60 text-gray-700'
              }`}
            >
              <FileText className="w-5 h-5 inline mr-2" />
              Ensaios
            </button>
            <button
              onClick={() => setActiveTab('evolution')}
              className={`clay-pill px-5 py-3 rounded-[16px] font-semibold transition-all ${
                activeTab === 'evolution'
                  ? 'bg-gradient-to-br from-[#B4E7CE] to-[#A7C7E7] text-white'
                  : 'bg-white/60 text-gray-700'
              }`}
            >
              <TrendingUp className="w-5 h-5 inline mr-2" />
              Evolução
            </button>
          </div>
        </motion.div>

        {/* Content */}
        <div className="max-w-6xl mx-auto">
          {activeTab === 'philosophers' && <FavoritePhilosophers />}
          {activeTab === 'concepts' && <FavoriteConcepts />}
          {activeTab === 'essays' && <SavedEssays />}
          {activeTab === 'evolution' && (
            <MonthlyEvolution concepts={favoriteConcepts} quotes={savedQuotes} />
          )}
          {activeTab === 'quotes' && (
            <div className="text-center py-12">
              <button
                onClick={() => navigate(createPageUrl('Home'), { state: { section: 'salvas' } })}
                className="clay-pill px-6 py-3 bg-white/60 text-gray-700 rounded-[16px] hover:scale-105 transition-all font-semibold"
              >
                Ver Citações Salvas
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}