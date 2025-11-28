import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum EstadoVisita {
  EN_CURSO = 'en_curso',
  FINALIZADA = 'finalizada',
  EMERGENCIA = 'emergencia',
}

export enum RangoEdad {
  MENOR_18 = 'menor_18',
  ENTRE_18_30 = '18_30',
  ENTRE_31_50 = '31_50',
  MAYOR_50 = 'mayor_50',
}

export enum Genero {
  MASCULINO = 'masculino',
  FEMENINO = 'femenino',
  OTRO = 'otro',
  PREFIERO_NO_DECIR = 'prefiero_no_decir',
}

@Entity('registro_visitas')
@Index(['estado'])
@Index(['fechaEntrada'])
export class VisitaEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // ========== DATOS PERSONALES (ENCRIPTADOS EN PRODUCCIÓN) ==========
  // Estos datos son solo para seguridad/emergencia
  @Column({ name: 'nombre_completo' })
  nombreCompleto: string;

  @Column({ nullable: true })
  email: string;

  @Column({ name: 'telefono_emergencia' })
  telefonoEmergencia: string;

  @Column({ name: 'contacto_emergencia', nullable: true })
  contactoEmergencia: string;

  // ========== DATOS DEMOGRÁFICOS ANÓNIMOS ==========
  // Para analytics - no vinculados a identidad
  @Column({
    name: 'rango_edad',
    type: 'enum',
    enum: RangoEdad,
    nullable: true,
  })
  rangoEdad: RangoEdad;

  @Column({
    name: 'genero',
    type: 'enum',
    enum: Genero,
    nullable: true,
  })
  genero: Genero;

  @Column({ name: 'ciudad_origen', nullable: true })
  ciudadOrigen: string;

  @Column({ name: 'pais_origen', nullable: true, default: 'Chile' })
  paisOrigen: string;

  // ========== DATOS DE VISITA ==========
  @Column({
    name: 'estado',
    type: 'enum',
    enum: EstadoVisita,
    default: EstadoVisita.EN_CURSO,
  })
  estado: EstadoVisita;

  @Column({ name: 'fecha_entrada', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  fechaEntrada: Date;

  @Column({ name: 'fecha_salida', type: 'timestamp', nullable: true })
  fechaSalida: Date;

  @Column({ name: 'duracion_minutos', type: 'int', nullable: true })
  duracionMinutos: number;

  @Column({ name: 'numero_visitantes', type: 'int', default: 1 })
  numeroVisitantes: number;

  @Column({ name: 'motivo_visita', nullable: true })
  motivoVisita: string;

  // PostGIS - Punto de entrada/salida (se manejan mediante query raw)
  @Column({
    name: 'punto_entrada',
    type: 'geography',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
    insert: false,
    update: false,
    select: false,
  })
  puntoEntrada: string;

  @Column({
    name: 'punto_salida',
    type: 'geography',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
    insert: false,
    update: false,
    select: false,
  })
  puntoSalida: string;

  // ========== CONSENTIMIENTO Y PRIVACIDAD ==========
  @Column({ name: 'consiente_datos', default: true })
  consienteDatos: boolean;

  @Column({ name: 'consiente_marketing', default: false })
  consienteMarketing: boolean;

  @Column({ name: 'acepta_terminos', default: true })
  aceptaTerminos: boolean;

  @Column('jsonb', { nullable: true })
  metadata: any;

  // ========== AUTO-ELIMINACIÓN GDPR ==========
  @Column({ name: 'eliminar_despues', type: 'timestamp', nullable: true })
  eliminarDespues: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
