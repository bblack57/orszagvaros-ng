import { Room } from '@/rooms/room.entity';
import { User } from '@/users/user.entity';
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';

export enum RoundStatus {
  Spinning = 'spinning',
  Playing  = 'playing',
  Finished = 'finished',
}

@Entity('rounds')
@Unique(['roomId', 'number'])
export class Round {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Room, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'room_id' })
  room: Room;

  @Column({ name: 'room_id', type: 'uuid' })
  roomId: string;

  @Column({ type: 'int' })
  number: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'spinner_id' })
  spinner: User;

  @Column({ name: 'spinner_id', type: 'uuid' })
  spinnerId: string;

  @Column({ type: 'varchar', length: 2, nullable: true })
  letter: string | null;

  @Column({ type: 'enum', enum: RoundStatus, enumName: 'round_status', default: RoundStatus.Spinning })
  status: RoundStatus;
  
  @Column({ name: 'started_at', type: 'timestamptz', nullable: true })
  startedAt: Date | null;
  
  @Column({ name: 'ended_at', type: 'timestamptz', nullable: true })
  endedAt: Date | null;
  
  @Column({ name: 'scored_at', type: 'timestamptz', nullable: true })
  scoredAt: Date | null;
  
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

}
