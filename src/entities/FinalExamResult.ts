import { Entity, Column, PrimaryGeneratedColumn, Index } from 'typeorm';

@Entity('final_exam_results')
@Index(['id_project'])
@Index(['id_teacher'])
export class FinalExamResult {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'float', nullable: true })
  exam_value: number | null;

  @Column({ type: 'text', nullable: true })
  exam_details: string | null;

  @Column({ type: 'int' })
  id_project: number;

  @Column({ type: 'int' })
  id_teacher: number;

  @Column({ type: 'int', nullable: true, default: 0 })
  exam_status: number | null;
}
