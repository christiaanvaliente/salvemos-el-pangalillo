import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { RutaEntity } from './ruta.entity';

export enum TipoPuntoInteres {
  MIRADOR = 'mirador',
  FLORA = 'flora',
  FAUNA = 'fauna',
  GEOLOGICO = 'geologico',
  HISTORICO = 'historico',
  CULTURAL = 'cultural',
  REFUGIO = 'refugio',
  AGUA = 'agua',
  PELIGRO = 'peligro',
  INFORMACION = 'informacion',
}

@Entity('puntos_interes')
@Index(['tipo'])
export class PuntoInteresEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  nombre: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string;

  @Column({
    type: 'enum',
    enum: TipoPuntoInteres,
  })
  tipo: TipoPuntoInteres;

  @Column('decimal', { precision: 10, scale: 7 })
  latitud: number;

  @Column('decimal', { precision: 10, scale: 7 })
  longitud: number;

  @Column({ nullable: true, type: 'float' })
  elevacion: number;

  // PostGIS Point
  @Column({
    type: 'geography',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  ubicacion: string;

  @Column({ nullable: true })
  imagen: string;

  @Column('simple-array', { nullable: true })
  imagenes: string[];

  @ManyToOne(() => RutaEntity, (ruta) => ruta.puntosInteres, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'ruta_id' })
  ruta: RutaEntity;

  @Column({ name: 'ruta_id', nullable: true })
  rutaId: string;

  @Column('jsonb', { nullable: true })
  metadata: any;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
