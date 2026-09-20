import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, User, BookOpen, TrendingUp, ArrowRight, ChevronDown, ChevronUp, Zap, Network } from 'lucide-react';

export default function TimelineEvent({ event, index, onPhilosopherClick, isHighlighted, onHover, allEvents }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getConnectedPhilosophers = () => {
    const connected = {
      influences: [],
      impacts: []
    };

    if (event.influences) {
      event.influences.forEach(influence => {
        const found = allEvents?.find(e => 
          e.philosopher === influence || e.title.includes(influence)
        );
        if (found) {
          connected.influences.push(found);
        }
      });
    }

    if (event.impacts) {
      event.impacts.forEach(impact => {
        const found = allEvents?.find(e => 
          e.philosopher === impact || e.title.includes(impact)
        );
        if (found) {
          connected.impacts.push(found);
        }
      });
    }

    return connected;
  };

  const connected = getConnectedPhilosophers();
  const hasConnections = connected.influences.length > 0 || connected.impacts.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: -50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`relative transition-all duration-300 ${isHighlighted ? 'scale-105' : ''}`}
      onMouseEnter={() => onHover && onHover(event.philosopher)}
      onMouseLeave={() => onHover && onHover(null)}
    >
      {/* Timeline Node */}
      <div className="flex items-start gap-6">
        {/* Year Badge */}
        <div className="flex-shrink-0 relative">
          <div 
            className="clay-card w-20 h-20 rounded-full flex items-center justify-center font-bold text-white relative z-10"
            style={{ 
              background: `linear-gradient(135deg, ${event.color || '#E0BBE4'}, ${event.color ? event.color + 'CC' : '#D4A5D8'})`
            }}
          >
            <div className="text-center">
              <p className="text-xs opacity-90">Ano</p>
              <p className="text-sm">{event.year}</p>
            </div>
          </div>
          {/* Connection Indicator */}
          {hasConnections && (
            <div 
              className="absolute -right-1 -top-1 w-6 h-6 rounded-full flex items-center justify-center z-20"
              style={{ 
                background: `linear-gradient(135deg, ${event.color || '#E0BBE4'}, ${event.color ? event.color + 'EE' : '#D4A5D8'})`
              }}
            >
              <Network className="w-3 h-3 text-white" />
            </div>
          )}
        </div>

        {/* Event Card */}
        <div className="flex-1">
          <div 
            className={`clay-card p-6 transition-all ${
              isHighlighted ? 'ring-4 ring-offset-2' : ''
            }`}
            style={{ 
              background: `linear-gradient(135deg, ${event.color ? event.color + '15' : '#E0BBE410'}, ${event.color ? event.color + '05' : '#D4A5D805'})`,
              ringColor: event.color || '#E0BBE4'
            }}
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-800 mb-2">{event.title}</h3>
                
                {/* Philosopher Name - Clickable */}
                <button
                  onClick={() => onPhilosopherClick(event.philosopher)}
                  className="inline-flex items-center gap-2 clay-pill px-4 py-2 rounded-[12px] text-sm font-semibold transition-all hover:scale-105"
                  style={{ 
                    background: `linear-gradient(135deg, ${event.color || '#E0BBE4'}, ${event.color ? event.color + 'CC' : '#D4A5D8'})`,
                    color: 'white'
                  }}
                >
                  <User className="w-4 h-4" />
                  {event.philosopher}
                </button>
              </div>

              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="clay-button px-3 py-2 bg-white/60 text-gray-700 rounded-[12px] hover:scale-105 transition-all"
              >
                {isExpanded ? (
                  <ChevronUp className="w-5 h-5" />
                ) : (
                  <ChevronDown className="w-5 h-5" />
                )}
              </button>
            </div>

            {/* Description */}
            <p className="text-gray-700 leading-relaxed mb-4">{event.description}</p>

            {/* Quick Info */}
            <div className="flex flex-wrap gap-3 mb-4">
              {/* School Badge */}
              {event.philosophicalSchool && (
                <span className="clay-tag px-3 py-1 bg-white/60 rounded-[10px] text-xs flex items-center gap-1">
                  <BookOpen className="w-3 h-3" />
                  {event.philosophicalSchool}
                </span>
              )}

              {/* Connection Count */}
              {hasConnections && (
                <span className="clay-tag px-3 py-1 bg-gradient-to-r from-[#B4E7CE]/30 to-[#A7C7E7]/30 rounded-[10px] text-xs flex items-center gap-1">
                  <Network className="w-3 h-3" />
                  {connected.influences.length + connected.impacts.length} conexões
                </span>
              )}
            </div>

            {/* Key Concepts */}
            {event.keyConcepts && event.keyConcepts.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-600 mb-2">Conceitos-chave:</p>
                <div className="flex flex-wrap gap-2">
                  {event.keyConcepts.map((concept, idx) => (
                    <span 
                      key={idx} 
                      className="clay-tag px-3 py-1 rounded-[10px] text-xs"
                      style={{ 
                        background: `linear-gradient(135deg, ${event.color ? event.color + '25' : '#E0BBE420'}, ${event.color ? event.color + '10' : '#D4A5D810'})`
                      }}
                    >
                      {concept}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Expanded Content */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="border-t border-gray-300 pt-4 space-y-4"
                >
                  {/* Influences */}
                  {event.influences && event.influences.length > 0 && (
                    <div className="clay-card bg-gradient-to-br from-[#FFD1DC]/20 to-[#FFC0CB]/20 p-4 rounded-[14px]">
                      <div className="flex items-center gap-2 mb-3">
                        <TrendingUp className="w-4 h-4 text-[#FFD1DC]" />
                        <h4 className="font-bold text-gray-800 text-sm">Influências Recebidas:</h4>
                      </div>
                      {connected.influences.length > 0 ? (
                        <div className="space-y-2">
                          {connected.influences.map((inf, idx) => (
                            <button
                              key={idx}
                              onClick={() => onPhilosopherClick(inf.philosopher)}
                              className="w-full text-left clay-card bg-white/50 p-3 rounded-[12px] hover:scale-[1.02] transition-all flex items-center justify-between group"
                            >
                              <div>
                                <p className="font-semibold text-gray-800 text-sm">{inf.philosopher}</p>
                                <p className="text-xs text-gray-600">{inf.year} • {inf.philosophicalSchool}</p>
                              </div>
                              <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-[#FFD1DC] transition-colors" />
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-1">
                          {event.influences.map((influence, idx) => (
                            <p key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                              <span className="clay-bullet bg-[#FFD1DC] mt-1.5"></span>
                              <span>{influence}</span>
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Impacts */}
                  {event.impacts && event.impacts.length > 0 && (
                    <div className="clay-card bg-gradient-to-br from-[#B4E7CE]/20 to-[#9FD8C3]/20 p-4 rounded-[14px]">
                      <div className="flex items-center gap-2 mb-3">
                        <Zap className="w-4 h-4 text-[#B4E7CE]" />
                        <h4 className="font-bold text-gray-800 text-sm">Impacto e Influência:</h4>
                      </div>
                      {connected.impacts.length > 0 ? (
                        <div className="space-y-2">
                          {connected.impacts.map((imp, idx) => (
                            <button
                              key={idx}
                              onClick={() => onPhilosopherClick(imp.philosopher)}
                              className="w-full text-left clay-card bg-white/50 p-3 rounded-[12px] hover:scale-[1.02] transition-all flex items-center justify-between group"
                            >
                              <div>
                                <p className="font-semibold text-gray-800 text-sm">{imp.philosopher}</p>
                                <p className="text-xs text-gray-600">{imp.year} • {imp.philosophicalSchool}</p>
                              </div>
                              <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-[#B4E7CE] transition-colors" />
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-1">
                          {event.impacts.map((impact, idx) => (
                            <p key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                              <span className="clay-bullet bg-[#B4E7CE] mt-1.5"></span>
                              <span>{impact}</span>
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
}