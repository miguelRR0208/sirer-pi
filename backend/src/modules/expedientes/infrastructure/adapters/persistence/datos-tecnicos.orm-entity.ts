import { Entity, PrimaryColumn, Column, UpdateDateColumn } from 'typeorm';

@Entity('datos_tecnicos_levantamiento')
export class DatosTecnicosOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ name: 'expediente_id', unique: true })
  expedienteId: string;

  @Column({ name: 'fecha_levantamiento', type: 'date' })
  fechaLevantamiento: Date;

  @Column({ name: 'hora_inicio' })
  horaInicio: string;

  @Column({ name: 'hora_fin' })
  horaFin: string;

  @Column({ name: 'numero_fotografias', nullable: true })
  numeroFotografias: number | null;

  @Column({ name: 'numero_grabaciones', nullable: true })
  numeroGrabaciones: number | null;

  @Column({ name: 'duracion_total_grabaciones', nullable: true })
  duracionTotalGrabaciones: string | null;

  @Column({ name: 'numero_georreferencias', nullable: true })
  numeroGeorreferencias: number | null;

  @Column({ name: 'integrantes_equipo', type: 'jsonb', default: '[]' })
  integrantesEquipo: string[];

  @Column({ name: 'comentarios_finales', type: 'text', nullable: true })
  comentariosFinales: string | null;

  @UpdateDateColumn({ name: 'fecha_actualizacion', type: 'timestamptz' })
  fechaActualizacion: Date;
}
