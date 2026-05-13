import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThan, Repository } from 'typeorm';
import { TokenBlacklistPort } from '../../../domain/ports/token-blacklist.port';
import { TokenRevocadoOrmEntity } from './token-revocado.orm-entity';

@Injectable()
export class TokenBlacklistAdapter implements TokenBlacklistPort {
  constructor(
    @InjectRepository(TokenRevocadoOrmEntity)
    private readonly repo: Repository<TokenRevocadoOrmEntity>,
  ) {}

  async revocarToken(jti: string, expiresAt: Date): Promise<void> {
    await this.repo.insert({ jti, expiresAt });
  }

  async estaRevocado(jti: string): Promise<boolean> {
    const count = await this.repo.count({
      where: { jti, expiresAt: MoreThan(new Date()) },
    });
    return count > 0;
  }
}
