// src/components/Camera/CameraCapture.tsx
import React, { useRef, useState, useEffect } from 'react';
import { Camera, RefreshCw, X, Check, AlertCircle } from 'lucide-react';

interface CameraCaptureProps {
  onCapture: (file: File) => void;
  onClose: () => void;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState('');
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [capturedImage, setCapturedImage] = useState<{ file: File; preview: string } | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);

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
          height: { ideal: 1080 }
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
        (err as any).name === 'NotAllowedError' 
          ? 'Permiso denegado. Por favor, permite el acceso a la cámara.'
          : (err as any).name === 'NotFoundError'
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

    if (!context) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `foto_${Date.now()}.jpg`, { 
          type: 'image/jpeg' 
        });
        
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
        if (prev && prev <= 1) {
          clearInterval(interval);
          setCountdown(null);
          takePhoto();
          return 0;
        }
        return prev ? prev - 1 : 0;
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
      <div className="fixed inset-0 bg-black/95 flex items-center justify-center z-50 p-4">
        <div className="bg-black/80 backdrop-blur-lg rounded-xl p-6 max-w-sm w-full border border-red-500/30">
          <div className="text-center">
            <div className="text-red-500 text-5xl mb-4 flex justify-center">
              <AlertCircle className="w-12 h-12" />
            </div>
            <h3 className="text-white font-semibold mb-2">Error en la cámara</h3>
            <p className="text-gray-400 text-sm mb-4">{error}</p>
            <button
              onClick={closeCamera}
              className="px-4 py-2 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white rounded-lg transition"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/95 flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-black to-red-950/50 rounded-2xl overflow-hidden max-w-3xl w-full border border-red-500/30 shadow-2xl shadow-red-600/20">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-red-900/50 to-orange-900/50 p-4 border-b border-red-500/30">
          <h3 className="text-white font-semibold flex items-center gap-2">
            <Camera className="w-5 h-5 text-red-400" />
            {capturedImage ? 'Foto capturada' : 'Tomar foto de perfil'}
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
                      <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-500 border-t-transparent mx-auto mb-3"></div>
                      <p className="text-gray-400 text-sm">Iniciando cámara...</p>
                    </div>
                  </div>
                )}

                {/* Countdown overlay */}
                {countdown && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/70">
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
                  className="p-3 bg-black/50 hover:bg-red-950/50 text-white rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed border border-red-500/30"
                  title="Cambiar cámara"
                >
                  <RefreshCw className="w-5 h-5" />
                </button>

                <button
                  onClick={takePhotoWithCountdown}
                  disabled={!isCameraReady}
                  className="px-6 py-3 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white rounded-lg transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Camera className="w-5 h-5" />
                  Capturar foto
                </button>

                <button
                  onClick={closeCamera}
                  className="p-3 bg-black/50 hover:bg-red-950/50 text-white rounded-lg transition border border-red-500/30"
                  title="Cerrar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Opción de captura rápida */}
              <div className="mt-3 text-center">
                <button
                  onClick={takePhoto}
                  disabled={!isCameraReady}
                  className="text-xs text-red-400 hover:text-red-300 transition disabled:opacity-50"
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
                  className="px-6 py-3 bg-black/50 hover:bg-red-950/50 text-white rounded-lg transition flex items-center gap-2 border border-red-500/30"
                >
                  <X className="w-5 h-5" />
                  Repetir
                </button>

                <button
                  onClick={acceptPhoto}
                  className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-lg transition flex items-center gap-2"
                >
                  <Check className="w-5 h-5" />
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