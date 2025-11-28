import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('microclimas')
@Index(['recordedAt'])
@Index(['sensorId'])
export class MicroclimaEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'sensor_id' })
  sensorId: string;

  @Column({ name: 'sensor_name', nullable: true })
  sensorName: string;

  @Column('decimal', { precision: 10, scale: 7 })
  latitude: number;

  @Column('decimal', { precision: 10, scale: 7 })
  longitude: number;

  // PostGIS geometry column - se calcula automáticamente mediante trigger
  @Column({
    name: 'location',
    type: 'geography',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
    insert: false,
    update: false,
    select: false,
  })
  location: string;

  @Column({ name: 'elevation', type: 'float', nullable: true })
  elevation: number;

  // Environmental data
  @Column({ name: 'temperature', type: 'float', nullable: true })
  temperature: number;

  @Column({ name: 'humidity', type: 'float', nullable: true })
  humidity: number;

  @Column({ name: 'pressure', type: 'float', nullable: true })
  pressure: number;

  @Column({ name: 'wind_speed', type: 'float', nullable: true })
  windSpeed: number;

  @Column({ name: 'wind_direction', type: 'float', nullable: true })
  windDirection: number;

  @Column({ name: 'rainfall', type: 'float', nullable: true })
  rainfall: number;

  @Column({ name: 'soil_moisture', type: 'float', nullable: true })
  soilMoisture: number;

  @Column({ name: 'soil_temperature', type: 'float', nullable: true })
  soilTemperature: number;

  @Column({ name: 'light_intensity', type: 'float', nullable: true })
  lightIntensity: number;

  @Column({ name: 'uv_index', type: 'float', nullable: true })
  uvIndex: number;

  @Column({ name: 'recorded_at', type: 'timestamp' })
  recordedAt: Date;

  @Column('jsonb', { nullable: true })
  metadata: any;

  @Column({ name: 'data_source', default: 'manual' })
  dataSource: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
