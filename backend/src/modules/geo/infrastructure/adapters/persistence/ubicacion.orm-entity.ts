import {
  Entity, PrimaryColumn, Column, UpdateDateColumn,
} from 'typeorm';
import { TipoPropiedad, TipoGeorreferencia, PuntoPoligonal } from '../../../domain/entities/ubicacion.entity';

@Entity('ubicaciones')
export class UbicacionOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ name: 'expediente_id', unique: true })
  expedienteId: string;

  @Column()
  estado: string;

  @Column()
  municipio: string;

  @Column()
  localidad: string;

  @Column({ name: 'tipo_propiedad' })
  tipoPropiedad: TipoPropiedad;

  @Column({ name: 'poblados_proximos', nullable: true })
  pobladosProximos: string | null;

  @Column({ name: 'tipo_georreferencia' })
  tipoGeorreferencia: TipoGeorreferencia;

  @Column({ name: 'lat_decimal', type: 'decimal', nullable: true })
  latDecimal: number | null;

  @Column({ name: 'lng_decimal', type: 'decimal', nullable: true })
  lngDecimal: number | null;

  @Column({ name: 'lat_gms', nullable: true })
  latGMS: string | null;

  @Column({ name: 'lng_gms', nullable: true })
  lngGMS: string | null;

  @Column({ type: 'decimal', nullable: true })
  altura: number | null;

  @Column({ type: 'decimal', nullable: true })
  area: number | null;

  @Column({ nullable: true })
  utm: string | null;

  @Column({ name: 'punto_referencia_gps', nullable: true })
  puntoReferenciaGps: string | null;

  @Column({ name: 'puntos_poligonal', type: 'jsonb', default: '[]' })
  puntosPoligonal: PuntoPoligonal[];

  @Column({ type: 'bytea', nullable: true })
  croquis: Buffer | null;

  @UpdateDateColumn({ name: 'fecha_actualizacion', type: 'timestamptz' })
  fechaActualizacion: Date;
}
