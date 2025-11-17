import { Entity, Column, PrimaryGeneratedColumn, Index } from 'typeorm';

@Entity('log_notifications')
@Index(['id_teacher'])
export class LogNotification {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  id_teacher: number;

  @Column({ type: 'text', nullable: true })
  description: string | null;
}
