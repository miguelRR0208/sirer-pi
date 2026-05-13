import { Entity, PrimaryColumn, Column } from 'typeorm';
import { FormaElemento } from '../../../domain/entities/elemento-fisico.entity';

@Entity('elementos_fisicos')
export class ElementoFisicoOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ name: 'expediente_id' })
  expedienteId: string;

  @Column()
  tipo: 'Natural' | 'Natural transformado';

  @Column()
  forma: FormaElemento;

  @Column({ name: 'ancestro_deidad', nullable: true })
  ancestroDeidad: string | null;

  @Column({ name: 'uso_lugar', nullable: true })
  usoLugar: string | null;

  @Column({ nullable: true })
  caracteristicas: string | null;

  @Column({ name: 'elementos_lugar', nullable: true })
  elementosLugar: string | null;

  @Column({ name: 'largo_m', type: 'decimal', nullable: true })
  largoM: number | null;

  @Column({ name: 'ancho_m', type: 'decimal', nullable: true })
  anchoM: number | null;

  @Column({ name: 'alto_m', type: 'decimal', nullable: true })
  altoM: number | null;

  @Column({ name: 'perimetro_m', type: 'decimal', nullable: true })
  perimetroM: number | null;
}
