import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('test_students_reg')
export class TestStudentReg {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255, unique: true })
  username: string;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  role: string | null;
}
