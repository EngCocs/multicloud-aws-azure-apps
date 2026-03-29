// src/components/Users/FiltrosPublicaciones.tsx
import React, { useState } from 'react';
import { Filter, Search, X } from 'lucide-react';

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
  const [busqueda, setBusqueda] = useState('');
  const [showFiltros, setShowFiltros] = useState(false);

  const etiquetasFiltradas = etiquetas.filter(tag =>
    tag.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setShowFiltros(!showFiltros)}
          className="flex items-center space-x-2 text-gray-300 hover:text-red-400 transition"
        >
          <Filter className="w-5 h-5" />
          <span className="text-sm">Filtrar publicaciones</span>
        </button>
        
        {filtroSeleccionado !== 'Todos' && (
          <button
            onClick={() => onFiltroChange('Todos')}
            className="flex items-center space-x-1 text-red-400 hover:text-red-300 text-sm"
          >
            <X className="w-4 h-4" />
            <span>Limpiar filtro</span>
          </button>
        )}
      </div>

      {showFiltros && (
        <div className="bg-black/40 backdrop-blur-sm border border-red-500/20 rounded-lg p-4">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar etiquetas..."
              className="w-full pl-9 pr-3 py-2 bg-black/50 border border-red-500/30 rounded-lg text-white text-sm focus:outline-none focus:border-red-500"
            />
          </div>
          
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                onFiltroChange('Todos');
                setShowFiltros(false);
              }}
              className={`px-3 py-1 rounded-full text-xs transition ${
                filtroSeleccionado === 'Todos'
                  ? 'bg-gradient-to-r from-red-600 to-orange-600 text-white'
                  : 'bg-black/50 text-gray-400 hover:text-red-400 border border-red-500/30'
              }`}
            >
              Todos
            </button>
            
            {etiquetasFiltradas.map((tag) => (
              <button
                key={tag}
                onClick={() => {
                  onFiltroChange(tag);
                  setShowFiltros(false);
                }}
                className={`px-3 py-1 rounded-full text-xs transition ${
                  filtroSeleccionado === tag
                    ? 'bg-gradient-to-r from-red-600 to-orange-600 text-white'
                    : 'bg-black/50 text-gray-400 hover:text-red-400 border border-red-500/30'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FiltrosPublicaciones;