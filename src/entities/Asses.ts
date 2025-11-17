import { Entity, Column, PrimaryGeneratedColumn, Index } from 'typeorm';

@Entity('asses')
@Index(['id_project'])
export class Asses {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  id_project: number;

  @Column({ type: 'float', nullable: true })
  asses1: number | null;

  @Column({ type: 'float', nullable: true })
  asses2: number | null;

  @Column({ type: 'float', nullable: true })
  asses3: number | null;

  @Column({ type: 'float', nullable: true })
  asses4: number | null;

  @Column({ type: 'float', nullable: true })
  asses5: number | null;

  @Column({ type: 'text', nullable: true })
  feedback: string | null;
}
