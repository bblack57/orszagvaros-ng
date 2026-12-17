import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';
import type { GameLanguage } from '@/rooms/room.entity';
import type { Category }     from '@/categories/categories.service';

@Entity('answer_checks')
export class AnswerCheck {
  @PrimaryColumn({ type: 'varchar', length: 5 })
  language: GameLanguage;

  @PrimaryColumn({ type: 'varchar', length: 20 })
  category: Category;

  @PrimaryColumn({ type: 'varchar', length: 50 })
  answer: string;

  @Column()
  valid: boolean;

  @Column({ type: 'varchar', length: 20 })
  source: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
