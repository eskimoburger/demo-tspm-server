import { Entity, Column, PrimaryColumn, Index } from 'typeorm';

@Entity('committee_project')
@Index(['project_name_eng'])
@Index(['project_id'])
export class CommitteeProject {
  @PrimaryColumn({ type: 'varchar', length: 255 })
  committee_name: string;

  @PrimaryColumn({ type: 'varchar', length: 255 })
  role: string;

  @PrimaryColumn({ type: 'int' })
  id_teacher: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  project_name_eng: string | null;

  @Column({ type: 'int', nullable: true, default: 0 })
  project_id: number | null;

  @Column({ type: 'int', nullable: true, default: 0 })
  status: number | null;

  @Column({ type: 'int', nullable: true, default: 0 })
  status_state3: number | null;

  @Column({ type: 'int', nullable: true, default: 0 })
  status_state5: number | null;
}
