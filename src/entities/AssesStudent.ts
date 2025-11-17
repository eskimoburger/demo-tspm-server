import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { TestStudent } from './TestStudent';

@Entity('asses_student')
@Index(['id_student'])
@Index(['id_project'])
export class AssesStudent {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  id_student: string;

  @Column({ type: 'int' })
  id_project: number;

  @Column({ type: 'float', nullable: true })
  student1: number | null;

  @Column({ type: 'float', nullable: true })
  student2: number | null;

  @Column({ type: 'float', nullable: true })
  student3: number | null;

  @Column({ type: 'float', nullable: true })
  student4: number | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  student_name: string | null;

  @ManyToOne(() => TestStudent, (testStudent) => testStudent.asses_student)
  @JoinColumn({ name: 'id_student' })
  test_students: TestStudent;
}
