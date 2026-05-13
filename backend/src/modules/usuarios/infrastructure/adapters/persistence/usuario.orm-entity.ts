import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('usuarios')
export class UsuarioOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  username: string;

  @Column({ unique: true })
  email: string;

  @Column({ name: 'password_hash' })
  passwordHash: string;

  @Column({ name: 'nombre_completo' })
  nombreCompleto: string;

  @Column()
  rol: string;

  @Column({ nullable: true })
  comunidad: string;

  @Column({ default: true })
  activo: boolean;

  @Column({ name: 'baja_por', nullable: true })
  bajaPor: string;

  @Column({ name: 'fecha_baja', nullable: true, type: 'timestamp' })
  fechaBaja: Date;

  @CreateDateColumn({ name: 'creado_en' })
  creadoEn: Date;

  @UpdateDateColumn({ name: 'actualizado_en' })
  actualizadoEn: Date;
}
