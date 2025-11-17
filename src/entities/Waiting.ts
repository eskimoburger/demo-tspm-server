import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('waiting')
export class Waiting {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  project_name_th: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  committee_name: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  pos: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  username_teacher: string | null;
}
