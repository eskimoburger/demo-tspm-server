import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, Index, CreateDateColumn } from 'typeorm';
import { Teacher } from './Teacher';

@Entity('notification')
@Index(['id_teacher'])
@Index(['project_name_eng'])
export class Notification {
  @PrimaryGeneratedColumn()
  id_noti: number;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  state_name: string | null;

  @Column({ type: 'int' })
  id_teacher: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  project_name_eng: string | null;

  @Column({ type: 'int', nullable: true })
  id_project: number | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  username_teacher: string | null;

  @CreateDateColumn({ type: 'timestamp', nullable: true, default: () => 'CURRENT_TIMESTAMP' })
  notification_date: Date | null;

  @ManyToOne(() => Teacher, (teacher) => teacher.notification)
  @JoinColumn({ name: 'id_teacher' })
  teachers: Teacher;
}
