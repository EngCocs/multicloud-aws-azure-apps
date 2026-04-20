// src/contexts/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { authService } from '../services/auth.service';
import { useNavigate } from 'react-router-dom';

interface AuthContextType {
  isAuthenticated: boolean;
  loading: boolean;
  usuarioId: string | null;
  username: string | null;
  usuario: any | null;
  login: (username: string, password: string) => Promise<void>;
  loginFacial: (imageBase64: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [usuarioId, setUsuarioId] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [usuario, setUsuario] = useState<any | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = () => {
      const authenticated = authService.isAuthenticated();
      setIsAuthenticated(authenticated);
      
      if (authenticated) {
        setUsuarioId(authService.getCurrentUserId());
        setUsername(authService.getCurrentUsername());
        setUsuario(authService.getCurrentUser());
      }
      
      setLoading(false);
    };
    
    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const response = await authService.login({ username: email, password });
      
      // Actualizar estado
      setIsAuthenticated(true);
      setUsuarioId(response.usuario_id.toString());
      setUsername(email);
      setUsuario({
        usuario_id: response.usuario_id,
        username: email,
        nombre_completo: response.nombre_completo || '',
        correo: response.correo || email
      });
      
      console.log('Login exitoso en contexto, redirigiendo...');
      
      // Redirigir explícitamente después del login
      navigate('/principal');
    } catch (error) {
      console.error('Error en login:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const loginFacial = async (imageBase64: string) => {
    setLoading(true);
    try {
      const response = await authService.loginFacial({ image_base64: imageBase64 });

      setIsAuthenticated(true);
      setUsuarioId(response.usuario_id.toString());
      setUsername(response.username || response.correo || null);
      setUsuario({
        usuario_id: response.usuario_id,
        username: response.username || response.correo || '',
        nombre_completo: response.nombre_completo || '',
        correo: response.correo || ''
      });

      navigate('/principal');
    } catch (error) {
      console.error('Error en login facial:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setIsAuthenticated(false);
    setUsuarioId(null);
    setUsername(null);
    setUsuario(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{
      isAuthenticated,
      loading,
      usuarioId,
      username,
      usuario,
      login,
      loginFacial,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};