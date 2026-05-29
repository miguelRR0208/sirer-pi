import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';
import { TipoArchivo } from '../../../domain/entities/archivo-multimedia.entity';

@Entity('archivos_multimedia')
export class ArchivoMultimediaOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'expediente_id' })
  expedienteId: string;

  @Column()
  tipo: TipoArchivo;

  @Column({ nullable: true })
  seccion: string | null;

  @Column()
  nombre: string;

  @Column({ name: 'mime_type' })
  mimeType: string;

  @Column({ name: 'tamano_bytes', type: 'bigint' })
  tamanoBytes: number;

  @Column({ type: 'bytea' })
  contenido: Buffer;

  @Column({ name: 'subido_por', nullable: true })
  subidoPor: string;

  @CreateDateColumn({ name: 'fecha_subida', type: 'timestamptz' })
  fechaSubida: Date;
}
