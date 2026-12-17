import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { User } from '@/users/user.entity';

export enum RoomStatus {
  Lobby     = 'lobby',
  Playing   = 'playing',
  Finished  = 'finished',
}

export type GameLanguage = 'hu' | 'en';

@Entity('rooms')
export class Room {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 6, unique: true })
  code: string;

  @Column({ type: 'varchar', length: 40, nullable: true })
  name: string | null;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'host_id' })
  host: User;

  @Column({ name: 'host_id' })
  hostId: string;

  @Column({ type: 'enum', enum: RoomStatus, default: RoomStatus.Lobby })
  status: RoomStatus;

  @Column({ type: 'varchar', length: 5, default: 'hu' })
  language: GameLanguage;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
