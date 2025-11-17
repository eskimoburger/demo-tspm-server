import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('course_notification')
export class CourseNotification {
  @PrimaryGeneratedColumn()
  id_noti: number;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  state_name: string | null;

  @Column({ type: 'int', nullable: true })
  id_project: number | null;

  @CreateDateColumn({ type: 'timestamp', nullable: true, default: () => 'CURRENT_TIMESTAMP' })
  notification_date: Date | null;
}
