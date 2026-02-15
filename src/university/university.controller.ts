import { Controller } from '@nestjs/common';
import { BaseCrudController } from '../base/BaseCrudController';
import { University } from './university.entity';
import { UniversityService } from './university.service';

@Controller('university')
export class UniversityController extends BaseCrudController<University> {
  constructor(universityService: UniversityService) {
    super(universityService);
  }
}
