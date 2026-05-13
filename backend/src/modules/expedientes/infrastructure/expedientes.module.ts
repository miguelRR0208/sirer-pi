import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExpedienteOrmEntity } from './adapters/persistence/expediente.orm-entity';
import { ExpedienteOrmAdapter } from './adapters/persistence/expediente.typeorm-adapter';
import { ExpedienteDomainService } from '../domain/expediente.domain-service';
import { CrearExpedienteUseCase } from '../application/use-cases/crear-expediente.use-case';
import { EditarDatosGeneralesUseCase } from '../application/use-cases/editar-datos-generales.use-case';
import { EditarExpedienteUseCase } from '../application/use-cases/editar-expediente.use-case';
import { EliminarExpedienteUseCase } from '../application/use-cases/eliminar-expediente.use-case';
import { BuscarExpedientesUseCase } from '../application/use-cases/buscar-expedientes.use-case';
import { ExpedienteController } from './adapters/http/expediente.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ExpedienteOrmEntity])],
  controllers: [ExpedienteController],
  providers: [
    { provide: 'ExpedienteRepositoryPort', useClass: ExpedienteOrmAdapter },
    ExpedienteDomainService,
    CrearExpedienteUseCase,
    EditarDatosGeneralesUseCase,
    EditarExpedienteUseCase,
    EliminarExpedienteUseCase,
    BuscarExpedientesUseCase,
  ],
})
export class ExpedientesModule {}
