import { Entity, Column, PrimaryColumn, OneToMany } from 'typeorm';
import { TestProject } from './TestProject';
import { AssesStudent } from './AssesStudent';

@Entity('test_students')
export class TestStudent {
  @PrimaryColumn({ type: 'varchar', length: 255 })
  student_id: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  prefix_th: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  student_name_th: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  student_lastname_th: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  student_name_eng: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  student_lastname_eng: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  student_email: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  phone: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  nickname: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  pic: string | null;

  @OneToMany(() => TestProject, (testProject) => testProject.test_students)
  test_project: TestProject[];

  @OneToMany(() => AssesStudent, (assesStudent) => assesStudent.test_students)
  asses_student: AssesStudent[];
}
