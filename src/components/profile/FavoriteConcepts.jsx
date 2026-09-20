import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Lightbulb, Edit, Trash2, Tag, StickyNote, X, Save, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function FavoriteConcepts() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const { data: favorites = [], isLoading } = useQuery({
    queryKey: ['favoriteConcepts'],
    queryFn: () => base44.entities.FavoriteConcept.list('-created_date'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.FavoriteConcept.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favoriteConcepts'] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.FavoriteConcept.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favoriteConcepts'] });
      setEditingId(null);
    },
  });

  const handleEdit = (fav) => {
    setEditingId(fav.id);
    setEditForm({
      notes: fav.notes || '',
      tags: fav.tags ? JSON.parse(fav.tags).join(', ') : '',
      key_insights: fav.key_insights || '',
      related_philosophers: fav.related_philosophers ? JSON.parse(fav.related_philosophers).join(', ') : '',
    });
  };

  const handleSave = (id) => {
    updateMutation.mutate({
      id,
      data: {
        ...editForm,
        tags: JSON.stringify(editForm.tags.split(',').map(t => t.trim()).filter(Boolean)),
        related_philosophers: JSON.stringify(editForm.related_philosophers.split(',').map(t => t.trim()).filter(Boolean)),
      },
    });
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="clay-loader mx-auto"></div>
      </div>
    );
  }

  if (favorites.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="clay-card bg-white/60 p-12 text-center"
      >
        <Lightbulb className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-800 mb-2">Nenhum conceito salvo ainda</h3>
        <p className="text-gray-600 mb-6">
          Explore conceitos filosóficos e adicione aos seus favoritos!
        </p>
        <button
          onClick={() => navigate(createPageUrl('Concepts'))}
          className="clay-pill px-6 py-3 bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] text-white rounded-[16px] font-semibold hover:scale-105 transition-all"
        >
          Explorar Conceitos
        </button>
      </motion.div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <AnimatePresence>
        {favorites.map((fav, idx) => {
          const tags = fav.tags ? JSON.parse(fav.tags) : [];
          const philosophers = fav.related_philosophers ? JSON.parse(fav.related_philosophers) : [];
          const isEditing = editingId === fav.id;

          return (
            <motion.div
              key={fav.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: idx * 0.05 }}
              className="clay-card bg-gradient-to-br from-white/80 to-white/60 p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-gray-800">{fav.concept_name}</h3>
                </div>
                <div className="flex gap-2">
                  {!isEditing ? (
                    <>
                      <button
                        onClick={() => handleEdit(fav)}
                        className="clay-icon-small bg-gradient-to-br from-[#A7C7E7] to-[#89CFF0] hover:scale-110 transition-all"
                      >
                        <Edit className="w-4 h-4 text-white" />
                      </button>
                      <button
                        onClick={() => deleteMutation.mutate(fav.id)}
                        className="clay-icon-small bg-gradient-to-br from-[#FFB4B4] to-[#FF9999] hover:scale-110 transition-all"
                      >
                        <Trash2 className="w-4 h-4 text-white" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => handleSave(fav.id)}
                        className="clay-icon-small bg-gradient-to-br from-[#B4E7CE] to-[#9FD8C3] hover:scale-110 transition-all"
                      >
                        <Save className="w-4 h-4 text-white" />
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="clay-icon-small bg-gradient-to-br from-[#FFB4B4] to-[#FF9999] hover:scale-110 transition-all"
                      >
                        <X className="w-4 h-4 text-white" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Related Philosophers */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <User className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-semibold text-gray-700">Filósofos:</span>
                </div>
                {isEditing ? (
                  <input
                    type="text"
                    value={editForm.related_philosophers}
                    onChange={(e) => setEditForm({ ...editForm, related_philosophers: e.target.value })}
                    placeholder="Platão, Aristóteles, etc"
                    className="w-full clay-inset bg-white/60 px-3 py-2 rounded-[12px] text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#B4E7CE]/50"
                  />
                ) : philosophers.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {philosophers.map((phil, i) => (
                      <span
                        key={i}
                        className="clay-tag px-3 py-1 bg-gradient-to-r from-[#E0BBE4]/20 to-[#D4A5D8]/20 rounded-[10px] text-xs font-medium"
                      >
                        {phil}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 italic">Nenhum filósofo relacionado</p>
                )}
              </div>

              {/* Tags */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <Tag className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-semibold text-gray-700">Tags:</span>
                </div>
                {isEditing ? (
                  <input
                    type="text"
                    value={editForm.tags}
                    onChange={(e) => setEditForm({ ...editForm, tags: e.target.value })}
                    placeholder="epistemologia, lógica, etc"
                    className="w-full clay-inset bg-white/60 px-3 py-2 rounded-[12px] text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#B4E7CE]/50"
                  />
                ) : tags.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag, i) => (
                      <span
                        key={i}
                        className="clay-tag px-3 py-1 bg-gradient-to-r from-[#B4E7CE]/20 to-[#A7C7E7]/20 rounded-[10px] text-xs font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 italic">Sem tags</p>
                )}
              </div>

              {/* Notes */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <StickyNote className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-semibold text-gray-700">Notas:</span>
                </div>
                {isEditing ? (
                  <textarea
                    value={editForm.notes}
                    onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                    placeholder="Suas anotações pessoais..."
                    rows={3}
                    className="w-full clay-inset bg-white/60 px-3 py-2 rounded-[12px] text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#B4E7CE]/50"
                  />
                ) : fav.notes ? (
                  <p className="text-sm text-gray-700 leading-relaxed clay-card bg-white/40 p-3 rounded-[12px]">
                    {fav.notes}
                  </p>
                ) : (
                  <p className="text-sm text-gray-500 italic">Sem notas</p>
                )}
              </div>

              {/* Key Insights */}
              {(isEditing || fav.key_insights) && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-semibold text-gray-700">Insights-Chave:</span>
                  </div>
                  {isEditing ? (
                    <textarea
                      value={editForm.key_insights}
                      onChange={(e) => setEditForm({ ...editForm, key_insights: e.target.value })}
                      placeholder="Principais insights sobre o conceito..."
                      rows={2}
                      className="w-full clay-inset bg-white/60 px-3 py-2 rounded-[12px] text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#B4E7CE]/50"
                    />
                  ) : (
                    <p className="text-sm text-gray-700 clay-card bg-gradient-to-r from-[#B4E7CE]/20 to-[#9FD8C3]/20 p-3 rounded-[12px]">
                      {fav.key_insights}
                    </p>
                  )}
                </div>
              )}

              <button
                onClick={() => navigate(createPageUrl('Concepts'), { state: { searchConcept: fav.concept_name } })}
                className="mt-4 w-full clay-pill px-4 py-2 bg-white/60 text-gray-700 rounded-[12px] hover:scale-[1.02] transition-all text-sm font-semibold"
              >
                Ver Detalhes
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}