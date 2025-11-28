import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum CategoriaConservacion {
  // Categorías oficiales de conservación en Chile
  EX = 'EX', // Extinta
  EW = 'EW', // Extinta en estado silvestre
  CR = 'CR', // En peligro crítico
  EN = 'EN', // En peligro
  VU = 'VU', // Vulnerable
  NT = 'NT', // Casi amenazada
  LC = 'LC', // Preocupación menor
  DD = 'DD', // Datos insuficientes
  NE = 'NE', // No evaluada
}

@Entity('estado_conservacion')
@Index(['scientificName'], { unique: true })
export class EstadoConservacionEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'scientific_name' })
  scientificName: string;

  @Column({
    name: 'categoria',
    type: 'enum',
    enum: CategoriaConservacion,
    default: CategoriaConservacion.NE,
  })
  categoria: CategoriaConservacion;

  @Column({ name: 'descripcion', nullable: true })
  descripcion: string;

  @Column({ name: 'fuente', nullable: true })
  fuente: string; // Ej: "MMA 2025", "RCE", etc.

  @Column('jsonb', { nullable: true })
  metadata: any;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
