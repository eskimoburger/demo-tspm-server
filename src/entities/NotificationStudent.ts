import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('notification_student')
export class NotificationStudent {
  @PrimaryGeneratedColumn()
  id_noti: number;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  state_name: string | null;

  @Column({ type: 'int', nullable: true })
  id_teacher: number | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  project_name_eng: string | null;

  @CreateDateColumn({ type: 'timestamp', nullable: true, default: () => 'CURRENT_TIMESTAMP' })
  notification_date: Date | null;
}
