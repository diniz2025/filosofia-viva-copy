import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Loader } from 'lucide-react';
import ReflectionCard from '@/components/reflection/ReflectionCard';
import AudioModeBar from '@/components/audio/AudioModeBar';

export default function Reflexao() {
  const [items, setItems] = useState(null);

  useEffect(() => {
    const load = async () => {
      const user = await base44.auth.me().catch(() => null);
      if (!user) {
        base44.auth.redirectToLogin(window.location.href);
        return;
      }
      const page = await base44.entities.DailyReflection.filter(
        { user_id: user.id },
        { sort: '-created_date', limit: 30 }
      );
      setItems(page.items);
    };
    load();
  }, []);

  if (!items) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="w-6 h-6 animate-spin text-[#c85a3a]" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-12 space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Reflexão diária</h1>
      {items.length > 0 && (
        <AudioModeBar
          items={items.map((r) => ({
            text: `"${r.quote_text}" — ${r.philosopher}. ${r.question ? 'Reflexão: ' + r.question : ''}`,
          }))}
        />
      )}
      {items.length === 0 && (
        <p className="text-gray-600">
          Você ainda não recebeu nenhuma reflexão. Uma citação dos seus favoritos chega todos os dias, seguida de uma pergunta para pensar.
        </p>
      )}
      {items.map((reflection) => (
        <ReflectionCard key={reflection.id} reflection={reflection} />
      ))}
    </div>
  );
}