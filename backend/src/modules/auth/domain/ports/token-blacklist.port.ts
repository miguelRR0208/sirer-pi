export interface TokenBlacklistPort {
  revocarToken(jti: string, expiresAt: Date): Promise<void>;
  estaRevocado(jti: string): Promise<boolean>;
}
