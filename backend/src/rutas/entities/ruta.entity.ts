import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { PuntoInteresEntity } from './punto-interes.entity';

export enum DificultadRuta {
  FACIL = 'facil',
  MODERADA = 'moderada',
  DIFICIL = 'dificil',
  MUY_DIFICIL = 'muy_dificil',
}

@Entity('rutas')
@Index(['slug'], { unique: true })
export class RutaEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  slug: string;

  @Column()
  nombre: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string;

  @Column({
    type: 'enum',
    enum: DificultadRuta,
    default: DificultadRuta.MODERADA,
  })
  dificultad: DificultadRuta;

  @Column({ name: 'distancia_km', type: 'float' })
  distanciaKm: number;

  @Column({ name: 'duracion_minutos', type: 'int' })
  duracionMinutos: number;

  @Column({ name: 'elevacion_ganancia', type: 'float', nullable: true })
  elevacionGanancia: number;

  @Column({ name: 'elevacion_maxima', type: 'float', nullable: true })
  elevacionMaxima: number;

  // PostGIS LineString para el trazado de la ruta
  @Column({
    type: 'geography',
    spatialFeatureType: 'LineString',
    srid: 4326,
    nullable: true,
  })
  trazado: string;

  // Puntos de la ruta como array JSON (lat, lng, elevation)
  @Column('jsonb', { nullable: true })
  puntos: Array<{
    lat: number;
    lng: number;
    elevation?: number;
  }>;

  @Column({ name: 'imagen_portada', nullable: true })
  imagenPortada: string;

  @Column('simple-array', { nullable: true })
  imagenes: string[];

  @Column({ default: false })
  circular: boolean;

  @Column({ name: 'publico', default: true })
  publico: boolean;

  @Column({ name: 'habilitada', default: true })
  habilitada: boolean;

  @OneToMany(() => PuntoInteresEntity, (poi) => poi.ruta)
  puntosInteres: PuntoInteresEntity[];

  @Column('simple-array', { nullable: true })
  etiquetas: string[];

  @Column('jsonb', { nullable: true })
  metadata: any;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
