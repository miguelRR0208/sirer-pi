import { Entity, PrimaryColumn, Column, UpdateDateColumn } from 'typeorm';

@Entity('ubicacion_geografica')
export class UbicacionGeograficaOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ name: 'expediente_id', unique: true })
  expedienteId: string;

  @Column({ nullable: true })
  estado: string | null;

  @Column({ nullable: true })
  municipio: string | null;

  @Column({ nullable: true })
  localidad: string | null;

  @Column({ name: 'tipo_propiedad', nullable: true })
  tipoPropiedad: string | null;

  @Column({ name: 'poblados_proximos', type: 'text', nullable: true })
  pobladosProximos: string | null;

  @Column({ name: 'tipo_georreferencia', nullable: true })
  tipoGeorreferencia: string | null;

  @Column({ name: 'lat_decimal', type: 'numeric', nullable: true })
  latDecimal: number | null;

  @Column({ name: 'lng_decimal', type: 'numeric', nullable: true })
  lngDecimal: number | null;

  @Column({ name: 'lat_gms', nullable: true })
  latGMS: string | null;

  @Column({ name: 'lng_gms', nullable: true })
  lngGMS: string | null;

  @Column({ type: 'numeric', nullable: true })
  altura: number | null;

  @Column({ type: 'numeric', nullable: true })
  area: number | null;

  @Column({ nullable: true })
  utm: string | null;

  @Column({ name: 'punto_referencia_gps', nullable: true })
  puntoReferenciaGps: string | null;

  @Column({ name: 'puntos_poligonal', type: 'jsonb', default: '[]' })
  puntosPoligonal: Array<{ puntoReferencia: string; utm: string; margenError?: number; altura?: number }>;

  @Column({ name: 'croquis_base64', type: 'text', nullable: true })
  croquisBase64: string | null;

  @UpdateDateColumn({ name: 'fecha_actualizacion', type: 'timestamptz' })
  fechaActualizacion: Date;
}
