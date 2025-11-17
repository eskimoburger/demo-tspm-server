import { Entity, Column, PrimaryColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { TestStudent } from './TestStudent';

@Entity('test_project')
@Index(['members'])
export class TestProject {
  @PrimaryColumn({ type: 'int', default: 0 })
  id_project: number;

  @PrimaryColumn({ type: 'varchar', length: 255 })
  members: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  project_name_th: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  project_name_eng: string | null;

  @Column({ type: 'int', nullable: true, default: 0 })
  status: number | null;

  @Column({ type: 'int', nullable: true, default: 0 })
  state: number | null;

  @ManyToOne(() => TestStudent, (testStudent) => testStudent.test_project)
  @JoinColumn({ name: 'members' })
  test_students: TestStudent;
}
