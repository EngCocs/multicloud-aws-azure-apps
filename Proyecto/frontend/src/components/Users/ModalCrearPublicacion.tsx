// src/components/Users/ModalCrearPublicacion.tsx
import React, { useState, useRef } from 'react';
import { X, ImageIcon, Tag, X as XIcon } from 'lucide-react';

interface ModalCrearPublicacionProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (imagen: File, descripcion: string, etiquetas: string[]) => void;
}

const ModalCrearPublicacion: React.FC<ModalCrearPublicacionProps> = ({
  isOpen,
  onClose,
  onCreate
}) => {
  const [descripcion, setDescripcion] = useState('');
  const [imagen, setImagen] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [etiquetas, setEtiquetas] = useState<string[]>([]);
  const [etiquetaActual, setEtiquetaActual] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Solo se permiten imágenes');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        alert('La imagen no debe exceder 10MB');
        return;
      }
      setImagen(file);
      const reader = new FileReader();
      reader.onload = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAgregarEtiqueta = () => {
    const etiquetaTrim = etiquetaActual.trim().toLowerCase();
    if (etiquetaTrim && !etiquetas.includes(etiquetaTrim) && etiquetas.length < 10) {
      setEtiquetas([...etiquetas, etiquetaTrim]);
      setEtiquetaActual('');
    }
  };

  const handleEliminarEtiqueta = (etiquetaAEliminar: string) => {
    setEtiquetas(etiquetas.filter(et => et !== etiquetaAEliminar));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAgregarEtiqueta();
    }
  };

  const handleSubmit = () => {
    if (!imagen) {
      alert('Debes seleccionar una imagen');
      return;
    }
    onCreate(imagen, descripcion, etiquetas);
    // Resetear formulario
    setDescripcion('');
    setImagen(null);
    setPreview(null);
    setEtiquetas([]);
    setEtiquetaActual('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-black to-red-950/50 rounded-xl border border-red-500/30 max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-red-500/30 sticky top-0 bg-black/90">
          <h3 className="text-white font-semibold">Crear publicación</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-red-400 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido */}
        <div className="p-4">
          {/* Imagen */}
          <div className="mb-4">
            <label className="block text-gray-300 text-sm mb-2">Imagen *</label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-red-500/30 rounded-lg p-8 text-center cursor-pointer hover:border-red-500 transition bg-black/30"
            >
              {preview ? (
                <img src={preview} alt="Preview" className="max-h-64 mx-auto rounded-lg" />
              ) : (
                <div className="flex flex-col items-center">
                  <ImageIcon className="w-12 h-12 text-gray-500 mb-2" />
                  <p className="text-gray-400 text-sm">Haz clic para seleccionar una imagen</p>
                  <p className="text-gray-500 text-xs mt-1">JPG, PNG, GIF hasta 10MB</p>
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
            />
          </div>

          {/* Descripción */}
          <div className="mb-4">
            <label className="block text-gray-300 text-sm mb-2">Descripción (opcional)</label>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="¿Qué estás pensando?"
              rows={3}
              className="w-full px-3 py-2 bg-black/50 border border-red-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
            />
          </div>

          {/* Etiquetas */}
          <div className="mb-4">
            <label className="block text-gray-300 text-sm mb-2">
              <Tag className="w-4 h-4 inline mr-1" />
              Etiquetas (opcional)
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {etiquetas.map((etiqueta) => (
                <span
                  key={etiqueta}
                  className="inline-flex items-center gap-1 bg-red-600/20 text-red-300 px-2 py-1 rounded-full text-sm"
                >
                  #{etiqueta}
                  <button
                    onClick={() => handleEliminarEtiqueta(etiqueta)}
                    className="hover:text-red-400"
                  >
                    <XIcon className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={etiquetaActual}
                onChange={(e) => setEtiquetaActual(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ej: tecnologia, programacion, usac"
                className="flex-1 px-3 py-2 bg-black/50 border border-red-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500 text-sm"
              />
              <button
                onClick={handleAgregarEtiqueta}
                disabled={!etiquetaActual.trim() || etiquetas.length >= 10}
                className="px-3 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-300 rounded-lg transition disabled:opacity-50 text-sm"
              >
                Agregar
              </button>
            </div>
            <p className="text-gray-500 text-xs mt-1">
              Presiona Enter para agregar. Máximo 10 etiquetas.
            </p>
          </div>

          {/* Botones */}
          <div className="flex justify-end space-x-3 mt-6">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-black/50 hover:bg-red-950/50 text-white rounded-lg transition border border-red-500/30"
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              disabled={!imagen}
              className="px-4 py-2 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white rounded-lg transition disabled:opacity-50"
            >
              Publicar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModalCrearPublicacion;