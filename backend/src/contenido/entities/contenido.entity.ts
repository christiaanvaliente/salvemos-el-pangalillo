import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum TipoContenido {
  HISTORIA = 'historia',
  CUENTO = 'cuento',
  PROGRAMA_EDUCATIVO = 'programa_educativo',
  ARTICULO = 'articulo',
  NOTICIA = 'noticia',
}

export enum EstadoContenido {
  BORRADOR = 'borrador',
  PUBLICADO = 'publicado',
  ARCHIVADO = 'archivado',
}

@Entity('contenido')
@Index(['tipo'])
@Index(['estado'])
@Index(['slug'], { unique: true })
export class ContenidoEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: TipoContenido,
  })
  tipo: TipoContenido;

  @Column({ unique: true })
  slug: string;

  @Column()
  titulo: string;

  @Column({ type: 'text', nullable: true })
  resumen: string;

  @Column({ type: 'text' })
  contenido: string;

  @Column({ name: 'imagen_portada', nullable: true })
  imagenPortada: string;

  @Column('simple-array', { nullable: true })
  imagenes: string[];

  @Column({ nullable: true })
  autor: string;

  @Column({
    type: 'enum',
    enum: EstadoContenido,
    default: EstadoContenido.BORRADOR,
  })
  estado: EstadoContenido;

  @Column({ name: 'fecha_publicacion', type: 'timestamp', nullable: true })
  fechaPublicacion: Date;

  @Column('simple-array', { nullable: true })
  tags: string[];

  @Column('simple-array', { nullable: true })
  categorias: string[];

  @Column({ name: 'orden', type: 'int', default: 0 })
  orden: number;

  @Column({ name: 'destacado', default: false })
  destacado: boolean;

  @Column({ name: 'vistas', type: 'int', default: 0 })
  vistas: number;

  @Column('jsonb', { nullable: true })
  metadata: any;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
