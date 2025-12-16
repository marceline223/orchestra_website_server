import { IsString, IsIn } from 'class-validator';

export class Sorting {
  @IsString()
  key!: string;

  @IsIn(['ASC', 'DESC'])
  order: 'ASC' | 'DESC';
}
