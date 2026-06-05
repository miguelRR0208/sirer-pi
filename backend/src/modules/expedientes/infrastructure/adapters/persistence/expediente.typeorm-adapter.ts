import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { ExpedienteOrmEntity } from './expediente.orm-entity';
import {
  ExpedienteRepositoryPort,
  BusquedaExpedienteInput,
  RestriccionRol,
} from '../../../domain/ports/expediente.repository-port';
import { Expediente, SeccionExpediente, PuebloOriginario } from '../../../domain/entities/expediente.entity';

@Injectable()
export class ExpedienteOrmAdapter implements ExpedienteRepositoryPort {
  constructor(
    @InjectRepository(ExpedienteOrmEntity)
    private readonly repo: Repository<ExpedienteOrmEntity>,
  ) {}

  async save(expediente: Expediente): Promise<Expediente> {
    const orm = this.repo.create(expediente as any);
    const guardado = await this.repo.save(orm) as unknown as ExpedienteOrmEntity;
    return this.toEntity(guardado);
  }

  async findById(id: string): Promise<Expediente | null> {
    const found = await this.repo.findOne({ where: { id } });
    return found ? this.toEntity(found) : null;
  }

  async existeNumeroLevantamiento(numero: string, excludeId?: string): Promise<boolean> {
    const qb = this.repo.createQueryBuilder('e')
      .where('e.numero_levantamiento = :numero', { numero });
    if (excludeId) {
      qb.andWhere('e.id != :excludeId', { excludeId });
    }
    return (await qb.getCount()) > 0;
  }

  async buscar(
    filtros: BusquedaExpedienteInput,
    restriccion: RestriccionRol,
  ): Promise<{ items: Expediente[]; total: number }> {
    const qb = this.repo.createQueryBuilder('e')
      .where('e.estado != :eliminado', { eliminado: 'Eliminado' });

    if (restriccion.rol === 'Investigador') {
      qb.andWhere(
        '(e.investigador_id = :uid OR e.investigadores_asignados @> :uidArr::jsonb)',
        { uid: restriccion.usuarioId, uidArr: JSON.stringify([restriccion.usuarioId]) },
      );
    }
    if (restriccion.rol === 'AutoridadIndigena') {
      qb.andWhere(
        '(e.investigador_id = :uid OR e.autoridades_asignadas @> :uidArr::jsonb)',
        { uid: restriccion.usuarioId, uidArr: JSON.stringify([restriccion.usuarioId]) },
      );
    }
    if (filtros.puebloOriginario) {
      qb.andWhere('e.pueblo_originario ILIKE :po', { po: `%${filtros.puebloOriginario}%` });
    }
    if (filtros.comunidad) {
      qb.andWhere('e.comunidad ILIKE :com', { com: `%${filtros.comunidad}%` });
    }
    if (filtros.nombreLugar) {
      qb.andWhere('e.nombre_lugar ILIKE :nl', { nl: `%${filtros.nombreLugar}%` });
    }
    if (filtros.tipoEspacio) {
      qb.andWhere('e.tipo_espacio = :te', { te: filtros.tipoEspacio });
    }
    if (filtros.estado) {
      qb.andWhere('e.estado = :est', { est: filtros.estado });
    }
    if (filtros.folio) {
      qb.andWhere('e.folio ILIKE :folio', { folio: `%${filtros.folio}%` });
    }
    if (filtros.numeroLevantamiento) {
      qb.andWhere('e.numero_levantamiento ILIKE :nl2', { nl2: `%${filtros.numeroLevantamiento}%` });
    }
    if (filtros.busquedaGeneral) {
      qb.andWhere(
        '(e.nombre_lugar ILIKE :bg OR e.comunidad ILIKE :bg OR e.folio ILIKE :bg OR e.numero_levantamiento ILIKE :bg)',
        { bg: `%${filtros.busquedaGeneral}%` },
      );
    }

    const pagina = filtros.pagina ?? 1;
    const limite = filtros.limite ?? 20;
    qb.skip((pagina - 1) * limite).take(limite);

    const [rows, total] = await qb.getManyAndCount();
    return { items: rows.map(r => this.toEntity(r)), total };
  }

  async findByIdConPermiso(id: string, usuarioId: string, rol: string): Promise<Expediente | null> {
    const found = await this.repo.findOne({ where: { id } });
    if (!found || found.estado === 'Eliminado') return null;
    if (rol === 'Investigador') {
      const asignados: string[] = found.investigadoresAsignados ?? [];
      if (found.investigadorId !== usuarioId && !asignados.includes(usuarioId)) return null;
    }
    if (rol === 'AutoridadIndigena') {
      const asignadas: string[] = found.autoridadesAsignadas ?? [];
      if (found.investigadorId !== usuarioId && !asignadas.includes(usuarioId)) return null;
    }
    return this.toEntity(found);
  }

  async asignarAutoridades(expedienteId: string, autoridadesIds: string[]): Promise<void> {
    await this.repo.update({ id: expedienteId }, { autoridadesAsignadas: autoridadesIds });
  }

  async asignarInvestigadores(expedienteId: string, investigadoresIds: string[]): Promise<void> {
    await this.repo.update({ id: expedienteId }, { investigadoresAsignados: investigadoresIds });
  }

  async updateSeccion(id: string, seccion: SeccionExpediente, datos: any): Promise<Expediente> {
    const columnMap: Record<SeccionExpediente, string[]> = {
      'datos-generales': [
        'puebloOriginario','nucleoAgrario','comunidad','numeroLevantamiento',
        'fechaLevantamiento','tipoEspacio','tipoEspacioPersonalizado','nombreLugar','alias','comoSeLlega',
      ],
      ubicacion: [],
      seccion3: [],
      seccion4: [],
      seccion5: [],
      seccion6: [],
      seccion7: [],
      seccion8: [],
    };

    const allowed = columnMap[seccion];
    const update: Partial<ExpedienteOrmEntity> = {};
    for (const key of allowed) {
      if (datos[key] !== undefined) {
        (update as any)[key] = datos[key];
      }
    }

    await this.repo.update({ id }, update);
    const updated = await this.repo.findOne({ where: { id } });
    return this.toEntity(updated!);
  }

  async darDeBaja(id: string, usuarioId: string): Promise<void> {
    await this.repo.update({ id }, {
      estado: 'Eliminado',
      bajaPor: usuarioId,
      fechaBaja: new Date(),
    });
  }

  async cambiarEstado(id: string, estado: string): Promise<Expediente> {
    await this.repo.update({ id }, { estado: estado as any, fechaUltimaModificacion: new Date() });
    const updated = await this.repo.findOne({ where: { id } });
    return this.toEntity(updated!);
  }

  async guardarHistoriaOral(
    expedienteId: string,
    historia: string | undefined,
    informantes: any[],
    rituales: any[],
  ): Promise<void> {
    // historia oral se delega a HistoriaOralAdapter; aquí solo marcamos fecha de modificación
    await this.repo.update({ id: expedienteId }, {});
  }

  async actualizarIndicadorFicha(expedienteId: string, cargada: boolean): Promise<void> {
    await this.repo.update({ id: expedienteId }, { fichaFisicaCargada: cargada });
  }

  async verificarCompletitud(expedienteId: string): Promise<boolean> {
    const found = await this.repo.findOne({ where: { id: expedienteId } });
    return found?.fichaFisicaCargada ?? false;
  }

  async publicar(id: string): Promise<void> {
    await this.repo.update({ id }, { publicado: true, fechaUltimaModificacion: new Date() });
  }

  async despublicar(id: string): Promise<void> {
    await this.repo.update({ id }, { publicado: false, fechaUltimaModificacion: new Date() });
  }

  async buscarPublicos(filtros: { busqueda?: string; comunidad?: string; pagina?: number; limite?: number }): Promise<{ items: Expediente[]; total: number }> {
    const qb = this.repo.createQueryBuilder('e')
      .where('e.publicado = true')
      .andWhere('e.estado != :eliminado', { eliminado: 'Eliminado' });

    if (filtros.busqueda) {
      qb.andWhere('(e.nombre_lugar ILIKE :b OR e.comunidad ILIKE :b)', { b: `%${filtros.busqueda}%` });
    }
    if (filtros.comunidad) {
      qb.andWhere('e.comunidad ILIKE :com', { com: `%${filtros.comunidad}%` });
    }

    const pagina = filtros.pagina ?? 1;
    const limite = filtros.limite ?? 20;
    qb.skip((pagina - 1) * limite).take(limite).orderBy('e.fecha_creacion', 'DESC');

    const [rows, total] = await qb.getManyAndCount();
    return { items: rows.map((r) => this.toEntity(r)), total };
  }

  private toEntity(orm: ExpedienteOrmEntity): Expediente {
    const exp = new Expediente();
    exp.id = orm.id;
    exp.folio = orm.folio;
    exp.puebloOriginario = orm.puebloOriginario as PuebloOriginario;
    exp.nucleoAgrario = orm.nucleoAgrario;
    exp.comunidad = orm.comunidad;
    exp.numeroLevantamiento = orm.numeroLevantamiento;
    exp.fechaLevantamiento = orm.fechaLevantamiento;
    exp.tipoEspacio = orm.tipoEspacio;
    exp.tipoEspacioPersonalizado = orm.tipoEspacioPersonalizado;
    exp.nombreLugar = orm.nombreLugar;
    exp.alias = orm.alias;
    exp.comoSeLlega = orm.comoSeLlega;
    exp.descripcionConformacion = orm.descripcionConformacion ?? null;
    exp.estado = orm.estado;
    exp.investigadorId = orm.investigadorId;
    exp.autoridadesAsignadas = orm.autoridadesAsignadas ?? [];
    exp.investigadoresAsignados = orm.investigadoresAsignados ?? [];
    exp.bajaPor = orm.bajaPor;
    exp.fechaBaja = orm.fechaBaja;
    exp.fichaFisicaCargada = orm.fichaFisicaCargada ?? false;
    exp.publicado = orm.publicado ?? false;
    exp.fechaCreacion = orm.fechaCreacion;
    exp.fechaUltimaModificacion = orm.fechaUltimaModificacion;
    return exp;
  }

  async actualizarDescripcionConformacion(id: string, descripcion: string | null): Promise<void> {
    await this.repo.update({ id }, { descripcionConformacion: descripcion } as any);
  }
}
