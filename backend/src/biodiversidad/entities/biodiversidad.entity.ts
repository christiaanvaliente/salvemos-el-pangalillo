import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { EstadoConservacionEntity } from './estado-conservacion.entity';
import { OrigenEspecieEntity } from './origen-especie.entity';

@Entity('biodiversidad')
@Index(['taxonId'])
@Index(['observedOn'])
export class BiodiversidadEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'inaturalist_id', unique: true })
  inaturalistId: number;

  @Column({ name: 'taxon_id' })
  taxonId: number;

  @Column({ name: 'scientific_name' })
  scientificName: string;

  @Column({ name: 'common_name', nullable: true })
  commonName: string;

  @Column({ name: 'iconic_taxon' })
  iconicTaxon: string;

  @Column({ name: 'quality_grade' })
  qualityGrade: string;

  @Column('decimal', { precision: 10, scale: 7 })
  latitude: number;

  @Column('decimal', { precision: 10, scale: 7 })
  longitude: number;

  // PostGIS geometry column - se calcula mediante query raw
  @Column({
    type: 'geography',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
    insert: false,
    update: false,
    select: false,
  })
  location: string;

  @Column({ name: 'observed_on', type: 'date' })
  observedOn: Date;

  @Column({ name: 'image_url', nullable: true })
  imageUrl: string;

  @Column({ name: 'observer_name', nullable: true })
  observerName: string;

  @Column('jsonb', { nullable: true })
  metadata: any;

  // Relaciones con estado de conservación y origen
  @ManyToOne(() => EstadoConservacionEntity, { nullable: true, eager: true })
  @JoinColumn({ name: 'estado_conservacion_id' })
  estadoConservacion: EstadoConservacionEntity;

  @ManyToOne(() => OrigenEspecieEntity, { nullable: true, eager: true })
  @JoinColumn({ name: 'origen_especie_id' })
  origenEspecie: OrigenEspecieEntity;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
