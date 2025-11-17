import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('students')
export class Student {
  @PrimaryColumn({ type: 'varchar', length: 255 })
  student_id: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  name_th: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  lastname_th: string | null;
}
