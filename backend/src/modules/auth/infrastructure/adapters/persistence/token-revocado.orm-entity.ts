import { Entity, Column, PrimaryGeneratedColumn, Index } from 'typeorm';

@Entity('tokens_revocados')
export class TokenRevocadoOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ unique: true })
  jti: string;

  @Column({ name: 'expires_at', type: 'timestamp' })
  expiresAt: Date;
}
