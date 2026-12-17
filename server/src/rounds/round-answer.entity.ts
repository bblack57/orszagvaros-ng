import { User }     from '@/users/user.entity';
import { Round }    from '@/rounds/round.entity';
import { Category } from '@/categories/categories.service';
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';

@Entity('round_answers')
export class RoundAnswer {
  @PrimaryColumn({ name: 'round_id', type: 'uuid' })
  roundId: string;

  @PrimaryColumn({ name: 'user_id', type: 'uuid' })
  userId: string;

  @ManyToOne(() => Round, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'round_id' })
  round: Round;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'jsonb' })
  answers: Partial<Record<Category, string>>;

  @Column({ type: 'jsonb', nullable: true })
  scores: Partial<Record<Category, number>> | null;

  @Column({ type: 'real', nullable: true })
  total: number | null;

  @Column({ type: 'jsonb', default: {} })
  overrides: Partial<Record<Category, boolean>>;

  @CreateDateColumn({ name: 'submitted_at', type: 'timestamptz' })
  submittedAt: Date;


}
