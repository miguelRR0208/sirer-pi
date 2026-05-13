import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AuthController } from './adapters/http/auth.controller';
import { AuthDomainService } from '../domain/auth.domain-service';
import { IniciarSesionUseCase } from '../application/use-cases/iniciar-sesion.use-case';
import { CerrarSesionUseCase } from '../application/use-cases/cerrar-sesion.use-case';
import { JwtStrategy } from './strategies/jwt.strategy';

import { UsuarioOrmEntity } from './adapters/persistence/usuario.orm-entity';
import { TokenRevocadoOrmEntity } from './adapters/persistence/token-revocado.orm-entity';
import { UsuarioOrmAdapter } from './adapters/persistence/usuario.typeorm-adapter';
import { TokenBlacklistAdapter } from './adapters/persistence/token-blacklist.typeorm-adapter';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: config.get('JWT_EXPIRES_IN', '8h') },
      }),
    }),
    TypeOrmModule.forFeature([UsuarioOrmEntity, TokenRevocadoOrmEntity]),
  ],
  controllers: [AuthController],
  providers: [
    AuthDomainService,
    IniciarSesionUseCase,
    CerrarSesionUseCase,
    JwtStrategy,
    { provide: 'UsuarioRepositoryPort', useClass: UsuarioOrmAdapter },
    { provide: 'TokenBlacklistPort', useClass: TokenBlacklistAdapter },
  ],
  exports: [JwtModule, TypeOrmModule, 'UsuarioRepositoryPort'],
})
export class AuthModule {}
