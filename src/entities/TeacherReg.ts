import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('teachers_reg')
export class TeacherReg {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255, unique: true })
  username: string;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  role: string | null;
}
