import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MailCheck, ShieldCheck, AlertCircle } from 'lucide-react';
import MenuPrincipal from '../components/Principal/MenuPrincipal';
import { authService } from '../services/auth.service';

const VerificarCorreo: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const emailFromState = (location.state as { email?: string } | null)?.email || '';

  const [correo, setCorreo] = useState(emailFromState);
  const [codigo, setCodigo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const cleanCode = codigo.trim();
    if (!correo.trim()) {
      setError('Debes ingresar tu correo.');
      return;
    }

    if (!/^\d{6}$/.test(cleanCode)) {
      setError('El código debe tener 6 dígitos.');
      return;
    }

    setLoading(true);
    try {
      const response = await authService.verifyEmail({
        correo: correo.trim(),
        codigo: cleanCode,
      });

      setSuccess(response.message || 'Correo verificado correctamente. Redirigiendo al login...');
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo verificar el correo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-black to-red-950/30">
      <MenuPrincipal />

      <section className="pt-24 pb-12">
        <div className="container mx-auto px-6 py-12">
          <div className="max-w-xl mx-auto bg-black/40 backdrop-blur-sm border border-red-500/20 rounded-xl p-8 shadow-2xl shadow-red-600/10">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-red-500 to-orange-600 rounded-2xl mb-4">
                <MailCheck className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-white">Verifica Tu Correo</h1>
              <p className="text-gray-400 text-sm mt-2">
                Te enviamos un código de 6 dígitos a tu correo. Ingrésalo aquí para activar tu cuenta.
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            )}

            {success && (
              <div className="mb-4 p-3 bg-green-500/20 border border-green-500/50 rounded-lg flex items-start gap-2">
                <ShieldCheck className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <p className="text-green-300 text-sm">{success}</p>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-gray-300 text-sm mb-2">Correo</label>
                <input
                  type="email"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  className="w-full px-3 py-3 bg-black/50 border border-red-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                  placeholder="correo@ejemplo.com"
                  disabled={loading}
                />
              </div>

              <div className="mb-6">
                <label className="block text-gray-300 text-sm mb-2">Código de verificación</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3 py-3 tracking-[0.35em] text-center text-xl bg-black/50 border border-red-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                  placeholder="000000"
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white py-3 rounded-lg font-semibold transition disabled:opacity-50"
              >
                {loading ? 'Verificando...' : 'Verificar correo'}
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => navigate('/login')}
                className="w-full mt-3 bg-black/50 border border-red-500/30 hover:bg-red-950/40 text-white py-3 rounded-lg font-semibold transition disabled:opacity-50"
              >
                Ir al login
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default VerificarCorreo;
