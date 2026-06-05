import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { authApi } from '../api/auth';
import { usuariosApi } from '../api/usuarios';
import type { Usuario } from '../types';

const INACTIVIDAD_MS = 60 * 60 * 1000; // 60 minutos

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
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cerrarSesionFn = useCallback(async () => {
    await authApi.cerrarSesion().catch(() => null);
    localStorage.removeItem('access_token');
    setUsuario(null);
  }, []);

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      cerrarSesionFn();
    }, INACTIVIDAD_MS);
  }, [cerrarSesionFn]);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) { setCargando(false); return; }
    usuariosApi.perfil()
      .then(setUsuario)
      .catch(() => localStorage.removeItem('access_token'))
      .finally(() => setCargando(false));
  }, []);

  useEffect(() => {
    if (!usuario) {
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }
    const eventos = ['mousemove', 'mousedown', 'keydown', 'keypress', 'input', 'change', 'scroll', 'touchstart', 'click', 'focus'];
    eventos.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    resetTimer();
    return () => {
      eventos.forEach((ev) => window.removeEventListener(ev, resetTimer));
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [usuario, resetTimer]);

  const iniciarSesion = useCallback(async (correo: string, contrasena: string) => {
    const { accessToken } = await authApi.iniciarSesion(correo, contrasena);
    localStorage.setItem('access_token', accessToken);
    const perfil = await usuariosApi.perfil();
    setUsuario(perfil);
  }, []);

  return (
    <AuthContext.Provider value={{ usuario, cargando, iniciarSesion, cerrarSesion: cerrarSesionFn }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
