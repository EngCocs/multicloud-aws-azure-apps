// src/components/Users/SolicitudAmistad.tsx
import React from 'react';
import { UserCheck, UserX, Clock } from 'lucide-react';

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
  const formatDate = (fechaStr: string) => {
    const fecha = new Date(fechaStr);
    const ahora = new Date();
    const diff = Math.floor((ahora.getTime() - fecha.getTime()) / 1000);
    
    if (diff < 60) return 'hace unos segundos';
    if (diff < 3600) return `hace ${Math.floor(diff / 60)} minutos`;
    if (diff < 86400) return `hace ${Math.floor(diff / 3600)} horas`;
    return fecha.toLocaleDateString();
  };

  return (
    <div className="bg-black/40 backdrop-blur-sm border border-red-500/20 rounded-lg p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <img 
            src={fotoPerfil} 
            alt={usuario} 
            className="w-12 h-12 rounded-full object-cover" 
          />
          <div>
            <h4 className="text-white font-medium">{usuario}</h4>
            <div className="flex items-center space-x-1 text-gray-500 text-xs">
              <Clock className="w-3 h-3" />
              <span>{formatDate(fecha)}</span>
            </div>
          </div>
        </div>
        
        <div className="flex space-x-2">
          <button
            onClick={() => onAceptar(id)}
            className="flex items-center space-x-1 bg-green-600/20 hover:bg-green-600/30 text-green-400 px-3 py-1.5 rounded-lg transition text-sm"
          >
            <UserCheck className="w-4 h-4" />
            <span>Aceptar</span>
          </button>
          <button
            onClick={() => onRechazar(id)}
            className="flex items-center space-x-1 bg-red-600/20 hover:bg-red-600/30 text-red-400 px-3 py-1.5 rounded-lg transition text-sm"
          >
            <UserX className="w-4 h-4" />
            <span>Rechazar</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SolicitudAmistad;