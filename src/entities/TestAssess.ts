import { Entity, Column, PrimaryGeneratedColumn, Index } from 'typeorm';

@Entity('test_assess')
@Index(['id_project'])
export class TestAssess {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  id_project: number;

  @Column({ type: 'text', nullable: true })
  test_feedback: string | null;
}
