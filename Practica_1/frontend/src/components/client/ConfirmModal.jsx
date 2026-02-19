// frontend/src/components/client/ConfirmModal.jsx
import React from 'react';

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, itemName }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay con blur */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      ></div>
      
      {/* Modal */}
      <div className="relative bg-gradient-to-br from-purple-900 to-purple-800 rounded-2xl p-8 max-w-md w-full border border-purple-500/30 shadow-2xl transform transition-all animate-fadeIn">
        {/* Icono de advertencia */}
        <div className="w-20 h-20 mx-auto mb-6 bg-red-500/20 rounded-full flex items-center justify-center border-2 border-red-500/50">
          <svg className="w-10 h-10 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </div>
        
        {/* Título */}
        <h3 className="text-2xl font-bold text-white text-center mb-3">
          {title || 'Confirmar eliminación'}
        </h3>
        
        {/* Mensaje */}
        <p className="text-purple-200 text-center mb-6">
          {message || '¿Estás seguro de que deseas eliminar este elemento?'}
        </p>
        
        {/* Nombre del elemento (opcional) */}
        {itemName && (
          <div className="bg-purple-900/50 rounded-lg p-3 mb-6 border border-purple-500/30">
            <p className="text-white font-medium text-center">"{itemName}"</p>
          </div>
        )}
        
        {/* Botones */}
        <div className="flex gap-4">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-purple-700/50 hover:bg-purple-700/70 text-white rounded-lg font-medium transition border border-purple-500/30 hover:scale-105"
          >
            Cancelar
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white rounded-lg font-medium transition transform hover:scale-105 shadow-lg shadow-red-600/30"
          >
            Eliminar
          </button>
        </div>
        
        {/* Botón cerrar (X) */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-purple-400 hover:text-white transition"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default ConfirmModal;