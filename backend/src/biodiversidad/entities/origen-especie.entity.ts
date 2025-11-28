import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum TipoOrigen {
  NATIVA = 'nativa',
  ENDEMICA = 'endemica', // Endémica de Chile
  INTRODUCIDA = 'introducida',
  INVASORA = 'invasora', // Introducida e invasora
  CRIPOTOGENICA = 'criptogenica', // Origen incierto
}

@Entity('origen_especie')
@Index(['scientificName'], { unique: true })
export class OrigenEspecieEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'scientific_name' })
  scientificName: string;

  @Column({
    name: 'tipo_origen',
    type: 'enum',
    enum: TipoOrigen,
    default: TipoOrigen.NATIVA,
  })
  tipoOrigen: TipoOrigen;

  @Column({ name: 'pais_origen', nullable: true })
  paisOrigen: string; // Para especies introducidas

  @Column({ name: 'region_endemica', nullable: true })
  regionEndemica: string; // Para especies endémicas

  @Column({ name: 'descripcion', nullable: true })
  descripcion: string;

  @Column('jsonb', { nullable: true })
  metadata: any;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
