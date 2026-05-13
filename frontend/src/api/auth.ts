import client from './client';
import type { AuthTokens } from '../types';

export const authApi = {
  iniciarSesion: (correo: string, contrasena: string) =>
    client.post<AuthTokens>('/auth/login', { correo, contrasena }).then((r) => r.data),

  cerrarSesion: () =>
    client.post('/auth/logout').then((r) => r.data),
};
