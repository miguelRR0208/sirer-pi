import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExpedienteOrmEntity } from './adapters/persistence/expediente.orm-entity';
import { HistoriaOralOrmEntity } from './adapters/persistence/historia-oral.orm-entity';
import { ElementoFisicoOrmEntity } from './adapters/persistence/elemento-fisico.orm-entity';
import { ConservacionRiesgosOrmEntity } from './adapters/persistence/conservacion-riesgos.orm-entity';
import { DatosTecnicosOrmEntity } from './adapters/persistence/datos-tecnicos.orm-entity';
import { AvalComunitarioOrmEntity } from './adapters/persistence/aval-comunitario.orm-entity';
import { UbicacionGeograficaOrmEntity } from './adapters/persistence/ubicacion-geografica.orm-entity';
import { UbicacionOrmAdapter } from './adapters/persistence/ubicacion.typeorm-adapter';
import { ArchivoMultimediaOrmEntity } from '../../multimedia/infrastructure/adapters/persistence/archivo-multimedia.orm-entity';
import { MultimediaOrmAdapter } from '../../multimedia/infrastructure/adapters/persistence/multimedia.typeorm-adapter';

import { ExpedienteOrmAdapter } from './adapters/persistence/expediente.typeorm-adapter';
import { HistoriaOralAdapter } from './adapters/persistence/historia-oral.typeorm-adapter';
import { ElementoOrmAdapter } from './adapters/persistence/elemento.typeorm-adapter';
import { ConservacionOrmAdapter } from './adapters/persistence/conservacion.typeorm-adapter';
import { DatosTecnicosOrmAdapter } from './adapters/persistence/datos-tecnicos.typeorm-adapter';
import { AvalOrmAdapter } from './adapters/persistence/aval.typeorm-adapter';

import { ExpedienteDomainService } from '../domain/expediente.domain-service';
import { CrearExpedienteUseCase } from '../application/use-cases/crear-expediente.use-case';
import { EditarDatosGeneralesUseCase } from '../application/use-cases/editar-datos-generales.use-case';
import { EditarExpedienteUseCase } from '../application/use-cases/editar-expediente.use-case';
import { EliminarExpedienteUseCase } from '../application/use-cases/eliminar-expediente.use-case';
import { BuscarExpedientesUseCase } from '../application/use-cases/buscar-expedientes.use-case';
import { EditarHistoriaOralUseCase } from '../application/use-cases/editar-historia-oral.use-case';
import { EditarElementosFisicosUseCase } from '../application/use-cases/editar-elementos-fisicos.use-case';
import { EditarConservacionRiesgosUseCase } from '../application/use-cases/editar-conservacion-riesgos.use-case';
import { EditarDatosTecnicosUseCase } from '../application/use-cases/editar-datos-tecnicos.use-case';
import { EditarAvalComunitarioUseCase } from '../application/use-cases/editar-aval-comunitario.use-case';
import { CambiarEstadoExpedienteUseCase } from '../application/use-cases/cambiar-estado-expediente.use-case';
import { ObtenerSeccionesExpedienteUseCase } from '../application/use-cases/obtener-secciones-expediente.use-case';
import { PublicarExpedienteUseCase } from '../application/use-cases/publicar-expediente.use-case';
import { DespublicarExpedienteUseCase } from '../application/use-cases/despublicar-expediente.use-case';
import { ExpedienteController } from './adapters/http/expediente.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ExpedienteOrmEntity,
      HistoriaOralOrmEntity,
      ElementoFisicoOrmEntity,
      ConservacionRiesgosOrmEntity,
      DatosTecnicosOrmEntity,
      AvalComunitarioOrmEntity,
      UbicacionGeograficaOrmEntity,
      ArchivoMultimediaOrmEntity,
    ]),
  ],
  controllers: [ExpedienteController],
  providers: [
    { provide: 'ExpedienteRepositoryPort', useClass: ExpedienteOrmAdapter },
    { provide: 'ElementoRepositoryPort', useClass: ElementoOrmAdapter },
    { provide: 'ConservacionRepositoryPort', useClass: ConservacionOrmAdapter },
    { provide: 'DatosTecnicosRepositoryPort', useClass: DatosTecnicosOrmAdapter },
    { provide: 'AvalRepositoryPort', useClass: AvalOrmAdapter },
    { provide: 'MultimediaRepositoryPort', useClass: MultimediaOrmAdapter },
    UbicacionOrmAdapter,
    ExpedienteOrmAdapter,
    HistoriaOralAdapter,
    ExpedienteDomainService,
    CrearExpedienteUseCase,
    EditarDatosGeneralesUseCase,
    EditarExpedienteUseCase,
    EliminarExpedienteUseCase,
    BuscarExpedientesUseCase,
    EditarHistoriaOralUseCase,
    EditarElementosFisicosUseCase,
    EditarConservacionRiesgosUseCase,
    EditarDatosTecnicosUseCase,
    EditarAvalComunitarioUseCase,
    CambiarEstadoExpedienteUseCase,
    ObtenerSeccionesExpedienteUseCase,
    PublicarExpedienteUseCase,
    DespublicarExpedienteUseCase,
  ],
  exports: [
    { provide: 'ExpedienteRepositoryPort', useClass: ExpedienteOrmAdapter },
    ExpedienteOrmAdapter,
    ExpedienteDomainService,
    ObtenerSeccionesExpedienteUseCase,
    UbicacionOrmAdapter,
  ],
})
export class ExpedientesModule {}
