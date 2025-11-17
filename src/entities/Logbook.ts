import { Entity, Column, PrimaryGeneratedColumn, Index } from 'typeorm';

@Entity('logbook')
@Index(['id_project'])
export class Logbook {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  id_project: number;

  @Column({ type: 'date', nullable: true })
  date: Date | null;

  @Column({ type: 'text', nullable: true })
  summary: string | null;

  @Column({ type: 'text', nullable: true })
  problem: string | null;

  @Column({ type: 'text', nullable: true })
  solution: string | null;

  @Column({ type: 'date', nullable: true })
  next_date: Date | null;

  @Column({ type: 'int', nullable: true })
  number: number | null;
}
