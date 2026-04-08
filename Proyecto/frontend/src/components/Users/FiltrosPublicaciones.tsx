// src/components/Users/FiltrosPublicaciones.tsx
import React from 'react';
import { Tag, Filter } from 'lucide-react';

interface FiltrosPublicacionesProps {
  etiquetas: string[];
  filtroSeleccionado: string;
  onFiltroChange: (etiqueta: string) => void;
}

const FiltrosPublicaciones: React.FC<FiltrosPublicacionesProps> = ({
  etiquetas,
  filtroSeleccionado,
  onFiltroChange
}) => {
  return (
    <div className="mb-6">
      <div className="flex items-center space-x-2 mb-3">
        <Filter className="w-4 h-4 text-gray-400" />
        <span className="text-gray-400 text-sm">Filtrar por:</span>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => onFiltroChange('Todos')}
          className={`px-3 py-1 rounded-full text-sm transition ${
            filtroSeleccionado === 'Todos'
              ? 'bg-gradient-to-r from-red-600 to-orange-600 text-white'
              : 'bg-black/50 text-gray-300 hover:bg-red-600/20 border border-red-500/30'
          }`}
        >
          Todos
        </button>
        {etiquetas.map((etiqueta) => (
          <button
            key={etiqueta}
            onClick={() => onFiltroChange(etiqueta)}
            className={`px-3 py-1 rounded-full text-sm transition flex items-center space-x-1 ${
              filtroSeleccionado === etiqueta
                ? 'bg-gradient-to-r from-red-600 to-orange-600 text-white'
                : 'bg-black/50 text-gray-300 hover:bg-red-600/20 border border-red-500/30'
            }`}
          >
            <Tag className="w-3 h-3" />
            <span>{etiqueta}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default FiltrosPublicaciones;