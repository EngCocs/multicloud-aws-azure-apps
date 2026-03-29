// src/components/Users/SolicitudAmistad.tsx
import React from 'react';
import { Check, X, Clock } from 'lucide-react';

interface SolicitudAmistadProps {
  id: string;
  usuario: string;
  fotoPerfil: string;
  fecha: string;
  onAceptar: (id: string) => void;
  onRechazar: (id: string) => void;
}

const SolicitudAmistad: React.FC<SolicitudAmistadProps> = ({
  id,
  usuario,
  fotoPerfil,
  fecha,
  onAceptar,
  onRechazar
}) => {
  return (
    <div className="bg-black/40 backdrop-blur-sm border border-red-500/20 rounded-lg p-4 flex items-center justify-between">
      <div className="flex items-center space-x-3">
        <img src={fotoPerfil} alt={usuario} className="w-12 h-12 rounded-full object-cover" />
        <div>
          <h4 className="text-white font-medium">{usuario}</h4>
          <p className="text-gray-500 text-xs flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {new Date(fecha).toLocaleDateString()}
          </p>
        </div>
      </div>
      <div className="flex space-x-2">
        <button
          onClick={() => onAceptar(id)}
          className="flex items-center space-x-1 bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-sm transition"
        >
          <Check className="w-4 h-4" />
          <span>Aceptar</span>
        </button>
        <button
          onClick={() => onRechazar(id)}
          className="flex items-center space-x-1 bg-red-600/50 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg text-sm transition"
        >
          <X className="w-4 h-4" />
          <span>Rechazar</span>
        </button>
      </div>
    </div>
  );
};

export default SolicitudAmistad;