import { IsString, IsIn, IsOptional } from 'class-validator';

export class FilterCondition {
  @IsString()
  key!: string;

  @IsOptional()
  value!: string | number | boolean | Array<string | number>;

  @IsIn([
    'equals',
    '=',
    'like',
    '~',
    'in',
    'contains',
    'gt',
    '>',
    'lt',
    '<',
    'gte',
    '>=',
    'lte',
    '<=',
    'isNull',
    'isNotNull',
  ])
  condition!: string;
}
