import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { BaseCrudService } from './BaseCrudService';
import { FilterQueryDto } from '../filter/FilterQueryDto';
import { BaseEntity } from './BaseEntity';

@Controller()
export abstract class BaseCrudController<T extends BaseEntity> {
  protected constructor(private readonly service: BaseCrudService<T>) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.service.findOne(id);
  }

  @Post('load')
  getFiltered(@Body() query: FilterQueryDto) {
    return this.service.getFiltered(query);
  }

  @Post()
  create(@Body() data: T) {
    return this.service.create(data);
  }

  @Put(':id')
  update(@Param('id') id: number, @Body() data: T) {
    return this.service.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: number) {
    return this.service.remove(id);
  }
}
