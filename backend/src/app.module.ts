import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthModule } from './modules/auth/infrastructure/auth.module';
import { UsuariosModule } from './modules/usuarios/infrastructure/usuarios.module';
import { ExpedientesModule } from './modules/expedientes/infrastructure/expedientes.module';
import { GeoModule } from './modules/geo/infrastructure/geo.module';
import { HistoriaOralModule } from './modules/historia_oral/infrastructure/historia-oral.module';
import { ElementoFisicoModule } from './modules/elemento_fisico/infrastructure/elemento-fisico.module';
import { ConservacionRiesgosModule } from './modules/conservacion_riesgos/infrastructure/conservacion-riesgos.module';
import { DatosTecnicosModule } from './modules/datos_tecnicos/infrastructure/datos-tecnicos.module';
import { AvalComunitarioModule } from './modules/aval_comunitario/infrastructure/aval-comunitario.module';
import { FichaOriginalModule } from './modules/ficha_original/infrastructure/ficha-original.module';
import { MultimediaModule } from './modules/multimedia/infrastructure/multimedia.module';
import { CatalogoModule } from './modules/catalogo/infrastructure/catalogo.module';
import { RutasModule } from './modules/rutas/infrastructure/rutas.module';
import { AdminSeedService } from './shared/seed/admin.seed';
import { UsuarioOrmEntity } from './modules/usuarios/infrastructure/adapters/persistence/usuario.orm-entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('POSTGRES_HOST', 'localhost'),
        port: config.get<number>('POSTGRES_PORT', 5432),
        database: config.get('POSTGRES_DB', 'sirer_pi'),
        username: config.get('POSTGRES_USER', 'sirer_user'),
        password: config.get('POSTGRES_PASSWORD', 'sirer_pass'),
        entities: [__dirname + '/modules/**/infrastructure/adapters/persistence/*.orm-entity{.ts,.js}'],
        synchronize: true,
        autoLoadEntities: true,
        ssl: config.get('POSTGRES_SSL') === 'true' ? { rejectUnauthorized: false } : false,
      }),
    }),
    TypeOrmModule.forFeature([UsuarioOrmEntity]),
    // DataSource queda disponible para inyectar en AdminSeedService
    AuthModule,
    UsuariosModule,
    ExpedientesModule,
    GeoModule,
    HistoriaOralModule,
    ElementoFisicoModule,
    ConservacionRiesgosModule,
    DatosTecnicosModule,
    AvalComunitarioModule,
    FichaOriginalModule,
    MultimediaModule,
    CatalogoModule,
    RutasModule,
  ],
  providers: [AdminSeedService],
})
export class AppModule {}
