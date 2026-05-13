import { Injectable, Inject } from '@nestjs/common';
import { TokenBlacklistPort } from '../../domain/ports/token-blacklist.port';
import { AuthDomainService } from '../../domain/auth.domain-service';

@Injectable()
export class CerrarSesionUseCase {
  constructor(
    @Inject('TokenBlacklistPort')
    private readonly tokenBlacklist: TokenBlacklistPort,
    private readonly authDomainService: AuthDomainService,
  ) {}

  async execute(token: string): Promise<void> {
    const jti = this.authDomainService.extraerJti(token);
    const expiresAt = this.authDomainService.extraerExpiracion(token);
    await this.tokenBlacklist.revocarToken(jti, expiresAt);
  }
}
