import React from 'react';
import { Clock } from 'lucide-react';

export default function TimelineLoader() {
  return (
    <div className="text-center py-20">
      <div className="clay-card bg-gradient-to-br from-[#E0BBE4]/20 to-[#A7C7E7]/20 p-12 max-w-md mx-auto">
        <div className="clay-loader mx-auto mb-6"></div>
        <Clock className="w-12 h-12 text-[#A888B5] mx-auto mb-4 opacity-50" />
        <p className="text-gray-700 text-lg font-medium mb-2">Viajando no tempo...</p>
        <p className="text-gray-600 text-sm">Carregando eventos filosóficos da história</p>
      </div>
    </div>
  );
}