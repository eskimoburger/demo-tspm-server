import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('students_reg_fortest')
export class StudentRegForTest {
  @PrimaryColumn({ type: 'varchar', length: 255 })
  username: string;

  @Column({ type: 'varchar', length: 255 })
  password: string;
}
