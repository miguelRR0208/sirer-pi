import { Entity, PrimaryColumn, Column, UpdateDateColumn } from 'typeorm';

@Entity('conservacion_riesgos')
export class ConservacionRiesgosOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ name: 'expediente_id', unique: true })
  expedienteId: string;

  @Column({ name: 'danos_humanos', type: 'text', nullable: true })
  danosHumanos: string | null;

  @Column({ name: 'danos_naturales', type: 'text', nullable: true })
  danosNaturales: string | null;

  @Column({ name: 'riesgos_humanos', type: 'text', nullable: true })
  riesgosHumanos: string | null;

  @Column({ name: 'riesgos_naturales', type: 'text', nullable: true })
  riesgosNaturales: string | null;

  @UpdateDateColumn({ name: 'fecha_actualizacion', type: 'timestamptz' })
  fechaActualizacion: Date;
}
