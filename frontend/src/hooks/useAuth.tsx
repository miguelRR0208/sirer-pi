import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../api/auth';
import { usuariosApi } from '../api/usuarios';
import type { Usuario } from '../types';

interface AuthContextValue {
  usuario: Usuario | null;
  cargando: boolean;
  iniciarSesion: (correo: string, contrasena: string) => Promise<void>;
  cerrarSesion: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) { setCargando(false); return; }
    usuariosApi.perfil()
      .then(setUsuario)
      .catch(() => localStorage.removeItem('access_token'))
      .finally(() => setCargando(false));
  }, []);

  const iniciarSesion = useCallback(async (correo: string, contrasena: string) => {
    const { accessToken } = await authApi.iniciarSesion(correo, contrasena);
    localStorage.setItem('access_token', accessToken);
    const perfil = await usuariosApi.perfil();
    setUsuario(perfil);
  }, []);

  const cerrarSesion = useCallback(async () => {
    await authApi.cerrarSesion().catch(() => null);
    localStorage.removeItem('access_token');
    setUsuario(null);
  }, []);

  return (
    <AuthContext.Provider value={{ usuario, cargando, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
