import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UbicacionOrmEntity } from './ubicacion.orm-entity';
import { UbicacionRepositoryPort } from '../../../domain/ports/ubicacion.repository-port';
import { Ubicacion } from '../../../domain/entities/ubicacion.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class UbicacionOrmAdapter implements UbicacionRepositoryPort {
  constructor(
    @InjectRepository(UbicacionOrmEntity)
    private readonly repo: Repository<UbicacionOrmEntity>,
  ) {}

  async upsert(expedienteId: string, ubicacion: Ubicacion): Promise<Ubicacion> {
    const existing = await this.repo.findOne({ where: { expedienteId } });
    const orm = this.repo.create({
      id: existing?.id ?? uuidv4(),
      expedienteId,
      estado: ubicacion.estado,
      municipio: ubicacion.municipio,
      localidad: ubicacion.localidad,
      tipoPropiedad: ubicacion.tipoPropiedad,
      pobladosProximos: ubicacion.pobladosProximos,
      tipoGeorreferencia: ubicacion.tipoGeorreferencia,
      latDecimal: ubicacion.latDecimal,
      lngDecimal: ubicacion.lngDecimal,
      latGMS: ubicacion.latGMS,
      lngGMS: ubicacion.lngGMS,
      altura: ubicacion.altura,
      area: ubicacion.area,
      utm: ubicacion.utm,
      puntosPoligonal: ubicacion.puntosPoligonal,
      croquis: ubicacion.croquis,
    });
    const saved = await this.repo.save(orm);
    return this.toEntity(saved);
  }

  async findByExpedienteId(expedienteId: string): Promise<Ubicacion | null> {
    const found = await this.repo.findOne({ where: { expedienteId } });
    return found ? this.toEntity(found) : null;
  }

  private toEntity(orm: UbicacionOrmEntity): Ubicacion {
    const u = new Ubicacion();
    u.id = orm.id;
    u.expedienteId = orm.expedienteId;
    u.estado = orm.estado;
    u.municipio = orm.municipio;
    u.localidad = orm.localidad;
    u.tipoPropiedad = orm.tipoPropiedad;
    u.pobladosProximos = orm.pobladosProximos;
    u.tipoGeorreferencia = orm.tipoGeorreferencia;
    u.latDecimal = orm.latDecimal !== null ? Number(orm.latDecimal) : null;
    u.lngDecimal = orm.lngDecimal !== null ? Number(orm.lngDecimal) : null;
    u.latGMS = orm.latGMS;
    u.lngGMS = orm.lngGMS;
    u.altura = orm.altura !== null ? Number(orm.altura) : null;
    u.area = orm.area !== null ? Number(orm.area) : null;
    u.utm = orm.utm;
    u.puntosPoligonal = orm.puntosPoligonal ?? [];
    u.croquis = orm.croquis;
    u.fechaActualizacion = orm.fechaActualizacion;
    return u;
  }
}
