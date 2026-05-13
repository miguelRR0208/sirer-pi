import { Injectable, UnauthorizedException, Inject } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { TokenBlacklistPort } from '../../domain/ports/token-blacklist.port';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    @Inject('TokenBlacklistPort') private readonly tokenBlacklist: TokenBlacklistPort,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_SECRET'),
      passReqToCallback: false,
    });
  }

  async validate(payload: any) {
    if (payload.jti) {
      const revocado = await this.tokenBlacklist.estaRevocado(payload.jti);
      if (revocado) {
        throw new UnauthorizedException('Token revocado');
      }
    }
    return { id: payload.sub, rol: payload.rol, comunidad: payload.comunidad };
  }
}
