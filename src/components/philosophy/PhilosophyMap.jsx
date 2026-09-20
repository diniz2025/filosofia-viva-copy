import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, BookOpen, Network, Zap, TrendingUp, Maximize2, Minimize2, Plus, X } from 'lucide-react';

export default function PhilosophyMap({ 
  centralNode, 
  nodeType = 'philosopher', // 'philosopher' or 'concept'
  onNodeClick,
  generatedImage
}) {
  const [nodes, setNodes] = useState([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedNode, setSelectedNode] = useState(null);
  const [hoveredNode, setHoveredNode] = useState(null);

  useEffect(() => {
    if (centralNode) {
      buildMap();
    }
  }, [centralNode]);

  const buildMap = () => {
    const mapNodes = [];
    
    // Central node
    mapNodes.push({
      id: 'central',
      label: centralNode.name || centralNode.title,
      type: nodeType,
      x: 50,
      y: 50,
      data: centralNode,
      color: nodeType === 'philosopher' ? '#E0BBE4' : '#A7C7E7',
      image: generatedImage
    });

    // Add influences (if philosopher)
    if (centralNode.keyInfluences) {
      centralNode.keyInfluences.forEach((influence, idx) => {
        const angle = (Math.PI * 2 * idx) / centralNode.keyInfluences.length - Math.PI / 2;
        const radius = 25;
        mapNodes.push({
          id: `influence-${idx}`,
          label: influence.name,
          type: 'influence',
          x: 50 + Math.cos(angle) * radius,
          y: 50 + Math.sin(angle) * radius,
          data: influence,
          color: '#FFD1DC',
          parentId: 'central'
        });
      });
    }

    // Add impacts
    if (centralNode.impactOnLaterThought) {
      centralNode.impactOnLaterThought.forEach((impact, idx) => {
        const angle = (Math.PI * 2 * idx) / centralNode.impactOnLaterThought.length + Math.PI / 2;
        const radius = 25;
        mapNodes.push({
          id: `impact-${idx}`,
          label: impact.name,
          type: 'impact',
          x: 50 + Math.cos(angle) * radius,
          y: 50 + Math.sin(angle) * radius,
          data: impact,
          color: '#B4E7CE',
          parentId: 'central'
        });
      });
    }

    // Add key concepts
    if (centralNode.keyConcepts || centralNode.contributions) {
      const concepts = centralNode.keyConcepts || centralNode.contributions || [];
      concepts.slice(0, 5).forEach((concept, idx) => {
        const angle = (Math.PI * 2 * idx) / Math.min(concepts.length, 5);
        const radius = 20;
        mapNodes.push({
          id: `concept-${idx}`,
          label: typeof concept === 'string' ? concept : concept.name,
          type: 'concept',
          x: 50 + Math.cos(angle) * radius,
          y: 50 + Math.sin(angle) * radius,
          data: concept,
          color: '#A7C7E7',
          parentId: 'central'
        });
      });
    }

    setNodes(mapNodes);
  };

  const handleNodeClick = (node) => {
    setSelectedNode(node);
    if (onNodeClick) {
      onNodeClick(node);
    }
  };

  const expandNode = (node) => {
    // Navigate to the node via the existing click handler
    handleNodeClick(node);
  };

  const getNodeIcon = (type) => {
    switch (type) {
      case 'philosopher': return User;
      case 'influence': return TrendingUp;
      case 'impact': return Zap;
      case 'concept': return BookOpen;
      default: return Network;
    }
  };

  const centralNodeData = nodes.find(n => n.id === 'central');

  return (
    <div className={`clay-card bg-gradient-to-br from-white/60 to-white/40 p-6 rounded-[20px] ${isExpanded ? 'fixed inset-4 z-50' : ''}`}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="clay-icon-small bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8]">
            <Network className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-xl font-bold text-gray-800">Mapa de Conexões</h3>
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="clay-button px-3 py-2 bg-white/60 text-gray-700 rounded-[12px] hover:scale-105 transition-all"
        >
          {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>

      <div className="relative" style={{ height: isExpanded ? 'calc(100vh - 200px)' : '600px' }}>
        <svg className="w-full h-full">
          {/* Draw connections */}
          {nodes.map(node => {
            if (node.parentId) {
              const parent = nodes.find(n => n.id === node.parentId);
              if (parent) {
                return (
                  <motion.line
                    key={`line-${node.id}`}
                    x1={`${parent.x}%`}
                    y1={`${parent.y}%`}
                    x2={`${node.x}%`}
                    y2={`${node.y}%`}
                    stroke={node.color}
                    strokeWidth="2"
                    strokeOpacity="0.3"
                    strokeDasharray={node.type === 'influence' ? '5,5' : '0'}
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.8, ease: "easeInOut" }}
                  />
                );
              }
            }
            return null;
          })}
        </svg>

        {/* Draw nodes */}
        {nodes.map((node, idx) => {
          const Icon = getNodeIcon(node.type);
          const isCentral = node.id === 'central';
          const isHovered = hoveredNode === node.id;
          const isSelected = selectedNode?.id === node.id;

          return (
            <motion.div
              key={node.id}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="absolute cursor-pointer group"
              style={{
                left: `${node.x}%`,
                top: `${node.y}%`,
                transform: 'translate(-50%, -50%)',
                zIndex: isCentral ? 20 : isHovered || isSelected ? 15 : 10
              }}
              onMouseEnter={() => setHoveredNode(node.id)}
              onMouseLeave={() => setHoveredNode(null)}
              onClick={() => handleNodeClick(node)}
            >
              <div
                className={`clay-card transition-all duration-300 ${
                  isCentral 
                    ? 'w-40 h-40' 
                    : 'w-24 h-24'
                } ${
                  isHovered || isSelected ? 'scale-110 ring-4 ring-white/50' : ''
                } rounded-[20px] flex flex-col items-center justify-center p-3`}
                style={{
                  background: `linear-gradient(135deg, ${node.color}40, ${node.color}20)`
                }}
              >
                {isCentral && node.image ? (
                  <img 
                    src={node.image} 
                    alt={node.label}
                    className="w-full h-full object-cover rounded-[16px] mb-2"
                  />
                ) : (
                  <div
                    className="clay-icon-small mb-2"
                    style={{
                      background: `linear-gradient(135deg, ${node.color}, ${node.color}CC)`
                    }}
                  >
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                )}
                
                <p className={`text-center font-semibold text-gray-800 ${
                  isCentral ? 'text-sm' : 'text-xs'
                } line-clamp-2`}>
                  {node.label}
                </p>

                {/* Expand button on hover for non-central nodes */}
                {!isCentral && isHovered && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      expandNode(node);
                    }}
                    className="absolute -top-2 -right-2 clay-button w-6 h-6 rounded-full bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] flex items-center justify-center text-white hover:scale-110 transition-transform"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Tooltip on hover */}
              <AnimatePresence>
                {isHovered && node.data?.description && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full mt-2 left-1/2 -translate-x-1/2 clay-card bg-gray-800 text-white p-3 rounded-[12px] text-xs max-w-xs z-50 pointer-events-none"
                  >
                    <p>{node.data.description}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-6 flex flex-wrap justify-center gap-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#FFD1DC' }}></div>
          <span className="text-gray-600">Influências</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#B4E7CE' }}></div>
          <span className="text-gray-600">Impactos</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#A7C7E7' }}></div>
          <span className="text-gray-600">Conceitos</span>
        </div>
      </div>

      {/* Selected Node Details */}
      <AnimatePresence>
        {selectedNode && selectedNode.id !== 'central' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="mt-6 clay-card bg-gradient-to-br from-[#E0BBE4]/20 to-[#A7C7E7]/20 p-4 rounded-[16px]"
          >
            <div className="flex items-start justify-between mb-3">
              <h4 className="font-bold text-gray-800">{selectedNode.label}</h4>
              <button
                onClick={() => setSelectedNode(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {selectedNode.data?.description && (
              <p className="text-sm text-gray-700 mb-3">{selectedNode.data.description}</p>
            )}
            <button
              onClick={() => onNodeClick && onNodeClick(selectedNode)}
              className="clay-button px-4 py-2 bg-gradient-to-br from-[#E0BBE4] to-[#D4A5D8] text-white rounded-[12px] hover:scale-105 transition-all text-sm font-semibold"
            >
              Explorar {selectedNode.type === 'philosopher' || selectedNode.type === 'influence' || selectedNode.type === 'impact' ? 'Filósofo' : 'Conceito'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Instructions */}
      <div className="mt-4 text-center">
        <p className="text-xs text-gray-500">
          Clique nos nós para explorar • Passe o mouse para detalhes • Use + para expandir conexões
        </p>
      </div>
    </div>
  );
}