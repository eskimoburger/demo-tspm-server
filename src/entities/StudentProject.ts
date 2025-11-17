import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('student_project')
export class StudentProject {
  @PrimaryColumn({ type: 'varchar', length: 255 })
  project_name_th: string;

  @PrimaryColumn({ type: 'varchar', length: 255 })
  student_name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  project_name_eng: string | null;
}
