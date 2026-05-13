import { Entity, PrimaryColumn, Column, UpdateDateColumn } from 'typeorm';
import { ParticipanteAval } from '../../../domain/entities/aval-comunitario.entity';

@Entity('aval_comunitario')
export class AvalComunitarioOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ name: 'expediente_id', unique: true })
  expedienteId: string;

  @Column()
  autoridad: string;

  @Column({ type: 'jsonb', default: '[]' })
  participantes: ParticipanteAval[];

  @UpdateDateColumn({ name: 'fecha_actualizacion', type: 'timestamptz' })
  fechaActualizacion: Date;
}
