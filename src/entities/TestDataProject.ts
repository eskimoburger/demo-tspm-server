import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('test_data_project')
export class TestDataProject {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', nullable: true, default: 0 })
  project_id: number | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  project_name_th: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  project_name_eng: string | null;

  @Column({ type: 'text', nullable: true })
  project_description: string | null;

  @Column({ type: 'int', nullable: true, default: 0 })
  state: number | null;

  @Column({ type: 'int', nullable: true, default: 0 })
  logbook: number | null;

  @Column({ type: 'int', nullable: true, default: 0 })
  asses_status: number | null;

  @Column({ type: 'int', nullable: true, default: 0 })
  test_status: number | null;

  @Column({ type: 'int', nullable: true, default: 0 })
  final_status: number | null;

  @Column({ type: 'int', nullable: true, default: 0 })
  final_assess: number | null;

  @Column({ type: 'int', nullable: true, default: 0 })
  final_asses: number | null;

  @Column({ type: 'int', nullable: true, default: 0 })
  final_count: number | null;

  @Column({ type: 'int', nullable: true })
  id_u: number | null;
}
