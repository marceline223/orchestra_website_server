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
    if (query.filters) {
      for (const [index, f] of query.filters.entries()) {
        const paramName = `${f.key.replace('.', '_')}_${index}`;

        switch (f.condition) {
          case 'equals':
          case '=':
            qb.andWhere(`${alias}.${f.key} = :${paramName}`, {
              [paramName]: f.value,
            });
            break;
          case 'like':
          case '~':
            qb.andWhere(`${alias}.${f.key} ILIKE :${paramName}`, {
              [paramName]: `%${String(f.value)}%`,
            });
            break;
          case 'in':
            qb.andWhere(`${alias}.${f.key} IN (:...${paramName})`, {
              [paramName]: f.value,
            });
            break;
          case 'contains': {
            const joinAlias = `${f.key.replace('.', '_')}_join_${index}`;
            const relation = f.key.split('.')[0];
            const field = f.key.split('.')[1];

            qb.leftJoin(`${alias}.${relation}`, joinAlias);
            qb.andWhere(`${joinAlias}.${field} = :${paramName}`, {
              [paramName]: f.value,
            });
            break;
          }
          case 'gt':
          case '>':
            qb.andWhere(`${alias}.${f.key} > :${paramName}`, {
              [paramName]: f.value,
            });
            break;
          case 'gte':
          case '>=':
            qb.andWhere(`${alias}.${f.key} >= :${paramName}`, {
              [paramName]: f.value,
            });
            break;
          case 'lt':
          case '<':
            qb.andWhere(`${alias}.${f.key} < :${paramName}`, {
              [paramName]: f.value,
            });
            break;
          case 'lte':
          case '<=':
            qb.andWhere(`${alias}.${f.key} <= :${paramName}`, {
              [paramName]: f.value,
            });
            break;
          case 'isNull':
            qb.andWhere(`${alias}.${f.key} IS NULL`);
            break;
          case 'isNotNull':
            qb.andWhere(`${alias}.${f.key} IS NOT NULL`);
            break;
        }
      }
    }
    // загрузка связанных сущностей
    query.relations?.forEach((path: string) => {
      const parts = path.split('.');

      let currentAlias = alias;
      let relationPath = '';

      parts.forEach((part, i) => {
        relationPath = `${currentAlias}.${part}`;
        const nextAlias = parts.slice(0, i + 1).join('_');

        if (
          !qb.expressionMap.joinAttributes.find(
            (j) => j.alias.name === nextAlias,
          )
        ) {
          qb.leftJoinAndSelect(relationPath, nextAlias);
        }

        currentAlias = nextAlias;
      });
    });

    // сортировка
    query.sort?.forEach((s: Sorting) => {
      qb.orderBy(`${alias}.${s.key}`, s.order || 'ASC');
    });

    // пагинация
    if (query.page && query.limit) {
      qb.skip((query.page - 1) * query.limit).take(query.limit);
    }
  }

  // хуки
  protected async beforeUpdate(entity: T, data: Partial<T>): Promise<void> {}

  protected async afterUpdate(entity: T, data: Partial<T>): Promise<void> {}
}
