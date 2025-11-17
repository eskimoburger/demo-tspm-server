import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('test_project_file')
export class TestProjectFile {
  @PrimaryColumn({ type: 'int' })
  id_project: number;

  @Column({ type: 'varchar', length: 500, nullable: true })
  state3_file: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  state9_file: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  final_file: string | null;
}
