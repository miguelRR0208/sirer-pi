import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('rutas')
export class RutaOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column()
  nombre: string;

  @Column()
  origen: string;

  @Column()
  destino: string;

  @Column({ name: 'expediente_ids', type: 'jsonb', default: '[]' })
  expedienteIds: string[];

  @Column({ name: 'creado_por' })
  creadoPor: string;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;

  @UpdateDateColumn({ name: 'modificado_en', type: 'timestamptz' })
  modificadoEn: Date;
}
