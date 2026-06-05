import { Entity, PrimaryColumn, Column, UpdateDateColumn } from 'typeorm';

@Entity('datos_tecnicos_levantamiento')
export class DatosTecnicosOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ name: 'expediente_id', unique: true })
  expedienteId: string;

  @Column({ name: 'fecha_levantamiento', type: 'date', nullable: true })
  fechaLevantamiento: Date | null;

  @Column({ name: 'hora_inicio' })
  horaInicio: string;

  @Column({ name: 'hora_fin' })
  horaFin: string;

  @Column({ name: 'numero_fotografias', nullable: true })
  numeroFotografias: number | null;

  @Column({ name: 'foto_archivo_desde', nullable: true })
  fotoArchivoDesde: string | null;

  @Column({ name: 'foto_archivo_hasta', nullable: true })
  fotoArchivoHasta: string | null;

  @Column({ name: 'numero_grabaciones', nullable: true })
  numeroGrabaciones: number | null;

  @Column({ name: 'grabacion_archivo_desde', nullable: true })
  grabacionArchivoDesde: string | null;

  @Column({ name: 'grabacion_archivo_hasta', nullable: true })
  grabacionArchivoHasta: string | null;

  @Column({ name: 'duracion_total_grabaciones', nullable: true })
  duracionTotalGrabaciones: string | null;

  @Column({ name: 'numero_georreferencias', nullable: true })
  numeroGeorreferencias: number | null;

  @Column({ name: 'geo_archivo_desde', nullable: true })
  geoArchivoDesde: string | null;

  @Column({ name: 'geo_archivo_hasta', nullable: true })
  geoArchivoHasta: string | null;

  @Column({ name: 'integrantes_equipo', type: 'jsonb', default: '[]' })
  integrantesEquipo: string[];

  @Column({ name: 'comentarios_finales', type: 'text', nullable: true })
  comentariosFinales: string | null;

  @UpdateDateColumn({ name: 'fecha_actualizacion', type: 'timestamptz' })
  fechaActualizacion: Date;
}
