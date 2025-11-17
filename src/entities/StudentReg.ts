import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('students_reg')
export class StudentReg {
  @PrimaryColumn({ type: 'varchar', length: 255 })
  username: string;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  role: string | null;
}
