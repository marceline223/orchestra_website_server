import { PrimaryGeneratedColumn, ObjectLiteral } from 'typeorm';

export class BaseEntity implements ObjectLiteral {
  @PrimaryGeneratedColumn()
  id: number;
}
