import client from './client';
import type { AuthTokens } from '../types';

export const authApi = {
  iniciarSesion: (username: string, password: string) =>
    client.post<AuthTokens>('/auth/login', { username, password }).then((r) => r.data),

  cerrarSesion: () =>
    client.post('/auth/logout').then((r) => r.data),
};
