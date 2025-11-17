import { Entity, Column, PrimaryGeneratedColumn, Index } from 'typeorm';

@Entity('final_assess')
@Index(['id_project'])
export class FinalAssess {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  id_project: number;

  @Column({ type: 'float', nullable: true })
  final1: number | null;

  @Column({ type: 'float', nullable: true })
  final2: number | null;

  @Column({ type: 'float', nullable: true })
  final3: number | null;

  @Column({ type: 'float', nullable: true })
  final4: number | null;

  @Column({ type: 'text', nullable: true })
  final_details: string | null;

  @Column({ type: 'int', nullable: true, default: 1 })
  times: number | null;
}
