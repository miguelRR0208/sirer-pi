import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { EstadoExpediente, TipoEspacio } from '../../../domain/entities/expediente.entity';

@Entity('expedientes')
export class ExpedienteOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ unique: true })
  folio: string;

  @Column({ name: 'pueblo_originario' })
  puebloOriginario: string;

  @Column({ name: 'nucleo_agrario', nullable: true })
  nucleoAgrario: string | null;

  @Column()
  comunidad: string;

  @Column({ name: 'numero_levantamiento', nullable: true })
  numeroLevantamiento: string | null;

  @Column({ name: 'fecha_levantamiento', type: 'date', nullable: true })
  fechaLevantamiento: Date | null;

  @Column({ name: 'tipo_espacio', nullable: true })
  tipoEspacio: TipoEspacio | null;

  @Column({ name: 'tipo_espacio_personalizado', nullable: true })
  tipoEspacioPersonalizado: string | null;

  @Column({ name: 'nombre_lugar' })
  nombreLugar: string;

  @Column({ nullable: true })
  alias: string | null;

  @Column({ name: 'como_se_llega', type: 'text', nullable: true })
  comoSeLlega: string | null;

  @Column({ name: 'descripcion_conformacion', type: 'text', nullable: true })
  descripcionConformacion: string | null;

  @Column({ default: 'Borrador' })
  estado: EstadoExpediente;

  @Column({ name: 'investigador_id' })
  investigadorId: string;

  @Column({ name: 'autoridades_asignadas', type: 'jsonb', default: '[]' })
  autoridadesAsignadas: string[];

  @Column({ name: 'investigadores_asignados', type: 'jsonb', default: '[]' })
  investigadoresAsignados: string[];

  @Column({ name: 'baja_por', nullable: true })
  bajaPor: string | null;

  @Column({ name: 'fecha_baja', type: 'timestamptz', nullable: true })
  fechaBaja: Date | null;

  @Column({ name: 'ficha_fisica_cargada', default: false })
  fichaFisicaCargada: boolean;

  @Column({ default: false })
  publicado: boolean;

  @CreateDateColumn({ name: 'fecha_creacion', type: 'timestamptz' })
  fechaCreacion: Date;

  @UpdateDateColumn({ name: 'fecha_ultima_modificacion', type: 'timestamptz' })
  fechaUltimaModificacion: Date;
}
