import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UbicacionGeograficaOrmEntity } from './ubicacion-geografica.orm-entity';

export interface UbicacionInput {
  id: string;
  estado?: string;
  municipio?: string;
  localidad?: string;
  tipoPropiedad?: string;
  pobladosProximos?: string;
  tipoGeorreferencia?: string;
  puntoReferenciaGps?: string;
  latDecimal?: number;
  lngDecimal?: number;
  latGMS?: string;
  lngGMS?: string;
  altura?: number;
  area?: number;
  utm?: string;
  puntosPoligonal?: Array<{ puntoReferencia: string; utm: string; margenError?: number; altura?: number }>;
  croquisBase64?: string;
}

@Injectable()
export class UbicacionOrmAdapter {
  constructor(
    @InjectRepository(UbicacionGeograficaOrmEntity)
    private readonly repo: Repository<UbicacionGeograficaOrmEntity>,
  ) {}

  async upsert(expedienteId: string, datos: UbicacionInput): Promise<UbicacionGeograficaOrmEntity> {
    const existing = await this.repo.findOne({ where: { expedienteId } });
    const orm = this.repo.create({
      ...datos,
      id: existing?.id ?? datos.id,
      expedienteId,
      latDecimal: datos.latDecimal ?? null,
      lngDecimal: datos.lngDecimal ?? null,
      altura: datos.altura ?? null,
      area: datos.area ?? null,
      puntosPoligonal: datos.puntosPoligonal ?? [],
    } as any);
    return (this.repo.save(orm) as unknown) as Promise<UbicacionGeograficaOrmEntity>;
  }

  async findByExpedienteId(expedienteId: string): Promise<UbicacionGeograficaOrmEntity | null> {
    return (await this.repo.findOne({ where: { expedienteId } })) ?? null;
  }
}
