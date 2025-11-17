import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Notification } from './Notification';

@Entity('teachers')
export class Teacher {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  name: string | null;

  @Column({ type: 'varchar', length: 255, unique: true, nullable: true })
  username: string | null;

  @OneToMany(() => Notification, (notification) => notification.teachers)
  notification: Notification[];
}
