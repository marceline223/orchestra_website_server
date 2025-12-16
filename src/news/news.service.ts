import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { News } from './news.entity';
import { Repository } from 'typeorm';
import { BaseCrudService } from '../base/BaseCrudService';

@Injectable()
export class NewsService extends BaseCrudService<News> {
  constructor(
    @InjectRepository(News)
    newsRepository: Repository<News>,
  ) {
    super(newsRepository, 'news');
  }
}
