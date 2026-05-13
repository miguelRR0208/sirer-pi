import { Entity, PrimaryColumn, Column, UpdateDateColumn } from 'typeorm';
import { Informante, Ritual } from '../../../domain/entities/historia-oral.entity';

@Entity('historia_oral')
export class HistoriaOralOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ name: 'expediente_id', unique: true })
  expedienteId: string;

  @Column({ name: 'historia_relatos', type: 'text', nullable: true })
  historiaRelatos: string | null;

  @Column({ type: 'jsonb', default: '[]' })
  informantes: Informante[];

  @Column({ type: 'jsonb', default: '[]' })
  rituales: Ritual[];

  @UpdateDateColumn({ name: 'fecha_actualizacion', type: 'timestamptz' })
  fechaActualizacion: Date;
}
