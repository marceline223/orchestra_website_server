import { Controller } from '@nestjs/common';
import { NewsService } from './news.service';
import { News } from './news.entity';
import { BaseCrudController } from '../base/BaseCrudController';

@Controller('news')
export class NewsController extends BaseCrudController<News> {
  constructor(newsService: NewsService) {
    super(newsService);
  }
}
