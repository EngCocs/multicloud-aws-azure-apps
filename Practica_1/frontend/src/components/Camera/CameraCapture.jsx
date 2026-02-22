// frontend/src/components/Camera/CameraCapture.jsx
import React, { useRef, useState, useEffect } from 'react';
import { FaCamera, FaSync, FaTimes, FaCheck } from 'react-icons/fa';

const CameraCapture = ({ onCapture, onClose }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [error, setError] = useState('');
  const [facingMode, setFacingMode] = useState('user');
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [countdown, setCountdown] = useState(null);

  // Inicializar cámara
  useEffect(() => {
    startCamera();
    
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [facingMode]);

  const startCamera = async () => {
    try {
      setError('');
      setIsCameraReady(false);
      
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          aspectRatio: { ideal: 1.7777777778 } // 16:9
        }
      });

      setStream(mediaStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => {
          setIsCameraReady(true);
        };
      }
    } catch (err) {
      console.error('Error al acceder a la cámara:', err);
      setError(
        err.name === 'NotAllowedError' 
          ? 'Permiso denegado. Por favor, permite el acceso a la cámara.'
          : err.name === 'NotFoundError'
          ? 'No se encontró ninguna cámara en tu dispositivo.'
          : 'No se pudo acceder a la cámara. Verifica tu conexión.'
      );
    }
  };

  const switchCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
    setCapturedImage(null);
  };

  const takePhoto = () => {
    if (!videoRef.current || !canvasRef.current || !isCameraReady) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    // Configurar canvas con la resolución del video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Dibujar el frame actual del video en el canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convertir a blob
    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `foto_${Date.now()}.jpg`, { 
          type: 'image/jpeg' 
        });
        
        // Crear URL para previsualización
        const imageUrl = URL.createObjectURL(blob);
        setCapturedImage({
          file,
          preview: imageUrl
        });
      }
    }, 'image/jpeg', 0.95);
  };

  const takePhotoWithCountdown = () => {
    setCountdown(3);
    const interval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setCountdown(null);
          takePhoto();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const acceptPhoto = () => {
    if (capturedImage) {
      onCapture(capturedImage.file);
    }
  };

  const retakePhoto = () => {
    if (capturedImage?.preview) {
      URL.revokeObjectURL(capturedImage.preview);
    }
    setCapturedImage(null);
  };

  const closeCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    if (capturedImage?.preview) {
      URL.revokeObjectURL(capturedImage.preview);
    }
    onClose();
  };

  if (error) {
    return (
      <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4">
        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 max-w-sm w-full border border-red-500/30">
          <div className="text-center">
            <div className="text-red-400 text-5xl mb-4">📷</div>
            <h3 className="text-white font-semibold mb-2">Error en la cámara</h3>
            <p className="text-gray-300 text-sm mb-4">{error}</p>
            <button
              onClick={closeCamera}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-2xl overflow-hidden max-w-3xl w-full border border-purple-500/30">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-900 to-pink-900 p-4">
          <h3 className="text-white font-semibold flex items-center gap-2">
            <FaCamera className="text-pink-400" />
            {capturedImage ? 'Foto capturada' : 'Tomar foto'}
          </h3>
        </div>

        {/* Contenido */}
        <div className="p-4">
          {!capturedImage ? (
            <>
              {/* Vista de cámara */}
              <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover transition-opacity duration-300 ${
                    isCameraReady ? 'opacity-100' : 'opacity-0'
                  }`}
                />
                
                {!isCameraReady && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-white text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent mx-auto mb-3"></div>
                      <p className="text-gray-400">Iniciando cámara...</p>
                    </div>
                  </div>
                )}

                {/* Countdown overlay */}
                {countdown && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                    <span className="text-white text-8xl font-bold animate-pulse">
                      {countdown}
                    </span>
                  </div>
                )}
              </div>

              {/* Controles */}
              <div className="flex justify-center gap-3 mt-4">
                <button
                  onClick={switchCamera}
                  disabled={!isCameraReady}
                  className="p-3 bg-purple-700 hover:bg-purple-800 text-white rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Cambiar cámara"
                >
                  <FaSync className="text-xl" />
                </button>

                <button
                  onClick={takePhotoWithCountdown}
                  disabled={!isCameraReady}
                  className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FaCamera />
                  Capturar foto
                </button>

                <button
                  onClick={closeCamera}
                  className="p-3 bg-gray-700 hover:bg-gray-800 text-white rounded-lg transition"
                  title="Cerrar"
                >
                  <FaTimes className="text-xl" />
                </button>
              </div>

              {/* Opción de captura rápida */}
              <div className="mt-3 text-center">
                <button
                  onClick={takePhoto}
                  disabled={!isCameraReady}
                  className="text-sm text-purple-400 hover:text-pink-400 transition disabled:opacity-50"
                >
                  Captura rápida (sin cuenta atrás)
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Vista previa de la foto capturada */}
              <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
                <img 
                  src={capturedImage.preview} 
                  alt="Preview" 
                  className="w-full h-full object-contain"
                />
              </div>

              {/* Controles de confirmación */}
              <div className="flex justify-center gap-3 mt-4">
                <button
                  onClick={retakePhoto}
                  className="px-6 py-3 bg-gray-700 hover:bg-gray-800 text-white rounded-lg transition flex items-center gap-2"
                >
                  <FaTimes />
                  Repetir
                </button>

                <button
                  onClick={acceptPhoto}
                  className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-lg transition flex items-center gap-2"
                >
                  <FaCheck />
                  Usar foto
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Canvas oculto para captura */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default CameraCapture;