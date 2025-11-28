import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  ContenidoEntity,
  TipoContenido,
  EstadoContenido,
} from './entities/contenido.entity';
import { CreateContenidoDto } from './dto/create-contenido.dto';

@Injectable()
export class ContenidoService {
  constructor(
    @InjectRepository(ContenidoEntity)
    private contenidoRepository: Repository<ContenidoEntity>,
  ) {}

  async create(createDto: CreateContenidoDto): Promise<ContenidoEntity> {
    const contenido = this.contenidoRepository.create(createDto);
    return this.contenidoRepository.save(contenido);
  }

  async findAll(filters?: {
    tipo?: TipoContenido;
    estado?: EstadoContenido;
    destacado?: boolean;
  }) {
    const query = this.contenidoRepository.createQueryBuilder('c');

    if (filters?.tipo) {
      query.where('c.tipo = :tipo', { tipo: filters.tipo });
    }

    if (filters?.estado) {
      query.andWhere('c.estado = :estado', { estado: filters.estado });
    } else {
      // Por defecto, solo contenido publicado
      query.andWhere('c.estado = :estado', {
        estado: EstadoContenido.PUBLICADO,
      });
    }

    if (filters?.destacado !== undefined) {
      query.andWhere('c.destacado = :destacado', {
        destacado: filters.destacado,
      });
    }

    query.orderBy('c.orden', 'ASC').addOrderBy('c.fecha_publicacion', 'DESC');

    return query.getMany();
  }

  async findBySlug(slug: string): Promise<ContenidoEntity> {
    const contenido = await this.contenidoRepository.findOne({
      where: { slug },
    });

    if (!contenido) {
      throw new NotFoundException('Contenido no encontrado');
    }

    // Incrementar vistas
    contenido.vistas += 1;
    await this.contenidoRepository.save(contenido);

    return contenido;
  }

  async findById(id: string): Promise<ContenidoEntity> {
    const contenido = await this.contenidoRepository.findOne({
      where: { id },
    });

    if (!contenido) {
      throw new NotFoundException('Contenido no encontrado');
    }

    return contenido;
  }

  async update(
    id: string,
    updateDto: Partial<CreateContenidoDto>,
  ): Promise<ContenidoEntity> {
    const contenido = await this.findById(id);
    Object.assign(contenido, updateDto);
    return this.contenidoRepository.save(contenido);
  }

  async delete(id: string): Promise<void> {
    const result = await this.contenidoRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException('Contenido no encontrado');
    }
  }

  async publish(id: string): Promise<ContenidoEntity> {
    const contenido = await this.findById(id);
    contenido.estado = EstadoContenido.PUBLICADO;
    contenido.fechaPublicacion = new Date();
    return this.contenidoRepository.save(contenido);
  }

  async getDestacados(): Promise<ContenidoEntity[]> {
    return this.contenidoRepository.find({
      where: {
        destacado: true,
        estado: EstadoContenido.PUBLICADO,
      },
      order: { orden: 'ASC' },
      take: 5,
    });
  }
}
