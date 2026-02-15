import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import {
  DeepPartial,
  FindOptionsWhere,
  ObjectLiteral,
  Repository,
  SelectQueryBuilder,
} from 'typeorm';
import { FilterQueryDto } from '../filter/FilterQueryDto';
import { BaseEntity } from './BaseEntity';
import { Sorting } from '../filter/Sorting';

@Injectable()
export abstract class BaseCrudService<T extends BaseEntity> {
  protected constructor(
    private readonly repository: Repository<T>,
    private readonly entityName: string,
  ) {}

  async findAll(): Promise<T[]> {
    return this.repository.find();
  }

  async findOne(id: number): Promise<T | null> {
    return this.repository.findOne({
      where: { id } as FindOptionsWhere<T>,
    });
  }

  async getFiltered(query?: FilterQueryDto): Promise<T[]> {
    const qb: SelectQueryBuilder<T> = this.repository.createQueryBuilder(
      this.entityName,
    );

    if (query) {
      this.applyQuery(qb, query, this.entityName);
    }
    return qb.getMany();
  }

  async create(data: T): Promise<T> {
    const created = this.repository.create(data);
    return this.repository.save(created);
  }

  async update(id: number, data: Partial<T>): Promise<T | null> {
    const entity = await this.repository.preload({
      id,
      ...data,
    } as DeepPartial<T>);

    if (!entity) {
      throw new NotFoundException(`Entity with id ${id} not found`);
    }

    await this.beforeUpdate(entity, data);
    Object.assign(entity, data);
    await this.repository.save(entity);

    await this.afterUpdate(entity, data);

    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id).then((entity) => {
      if (entity) {
        return this.repository.remove(entity).catch((err: Error) => {
          throw new InternalServerErrorException(err.message);
        });
      }
      return null;
    });
  }

  private applyQuery<T extends ObjectLiteral>(
    qb: SelectQueryBuilder<T>,
    query: FilterQueryDto,
    alias: string,
  ): void {
    // загрузка связанных сущностей
    query.relations?.forEach((path: string) => {
      this.ensureJoinAndSelect(qb, alias, path);
    });

    if (query.filters) {
      for (const [index, f] of query.filters.entries()) {
        const paramName = `${f.key.replace('.', '_')}_${index}`;

        const { alias: fieldAlias, field } = this.ensureJoins(qb, alias, f.key);

        switch (f.condition) {
          case 'equals':
          case '=':
            qb.andWhere(`${fieldAlias}.${field} = :${paramName}`, {
              [paramName]: f.value,
            });
            break;

          case 'like':
          case '~':
            qb.andWhere(`${fieldAlias}.${field} ILIKE :${paramName}`, {
              [paramName]: `%${String(f.value)}%`,
            });
            break;

          case 'in':
            qb.andWhere(`${fieldAlias}.${field} IN (:...${paramName})`, {
              [paramName]: f.value,
            });
            break;

          case 'gt':
          case '>':
            qb.andWhere(`${fieldAlias}.${field} > :${paramName}`, {
              [paramName]: f.value,
            });
            break;

          case 'gte':
          case '>=':
            qb.andWhere(`${fieldAlias}.${field} >= :${paramName}`, {
              [paramName]: f.value,
            });
            break;

          case 'lt':
          case '<':
            qb.andWhere(`${fieldAlias}.${field} < :${paramName}`, {
              [paramName]: f.value,
            });
            break;

          case 'lte':
          case '<=':
            qb.andWhere(`${fieldAlias}.${field} <= :${paramName}`, {
              [paramName]: f.value,
            });
            break;

          case 'isNull':
            qb.andWhere(`${fieldAlias}.${field} IS NULL`);
            break;

          case 'isNotNull':
            qb.andWhere(`${fieldAlias}.${field} IS NOT NULL`);
            break;
        }
      }
    }

    // сортировка
    query.sort?.forEach((s: Sorting) => {
      qb.orderBy(`${alias}.${s.key}`, s.order || 'ASC');
    });

    // пагинация
    if (query.page && query.limit) {
      qb.skip((query.page - 1) * query.limit).take(query.limit);
    }
  }

  private ensureJoins<T extends ObjectLiteral>(
    qb: SelectQueryBuilder<T>,
    baseAlias: string,
    path: string,
  ): { alias: string; field: string } {
    const parts = path.split('.');

    if (parts.length === 1) {
      return { alias: baseAlias, field: parts[0] };
    }

    let currentAlias = baseAlias;

    for (let i = 0; i < parts.length - 1; i++) {
      const relation = parts[i];
      const joinAlias = parts.slice(0, i + 1).join('_');

      if (
        !qb.expressionMap.joinAttributes.find((j) => j.alias.name === joinAlias)
      ) {
        qb.leftJoin(`${currentAlias}.${relation}`, joinAlias);
      }

      currentAlias = joinAlias;
    }

    return {
      alias: currentAlias,
      field: parts[parts.length - 1],
    };
  }

  private ensureJoinAndSelect<T extends ObjectLiteral>(
    qb: SelectQueryBuilder<T>,
    baseAlias: string,
    path: string,
  ): void {
    const parts = path.split('.');

    let currentAlias = baseAlias;

    for (let i = 0; i < parts.length; i++) {
      const relation = parts[i];
      const joinAlias = parts.slice(0, i + 1).join('_');

      if (
        !qb.expressionMap.joinAttributes.find((j) => j.alias.name === joinAlias)
      ) {
        qb.leftJoinAndSelect(`${currentAlias}.${relation}`, joinAlias);
      }

      currentAlias = joinAlias;
    }
  }

  // хуки
  protected async beforeUpdate(entity: T, data: Partial<T>): Promise<void> {}

  protected async afterUpdate(entity: T, data: Partial<T>): Promise<void> {}
}
