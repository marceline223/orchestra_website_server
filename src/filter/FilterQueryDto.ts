import { IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { FilterCondition } from './FilterCondition';
import { Sorting } from './Sorting';

/**
 * Класс для реализации дополнительных опций к get-запросам.
 * Содержит фильтры, сортировки, номер страницы и лимит записей для пагинации.
 */
export class FilterQueryDto {
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => FilterCondition)
  filters?: FilterCondition[];

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => Sorting)
  sort?: Sorting[];

  @IsOptional()
  page?: number;

  @IsOptional()
  limit?: number;

  @IsOptional()
  @IsString({ each: true })
  relations?: string[];
}
