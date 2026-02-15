import { Injectable } from '@nestjs/common';
import { BaseCrudService } from '../base/BaseCrudService';
import { University } from './university.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class UniversityService extends BaseCrudService<University> {
  constructor(
    @InjectRepository(University)
    universityRepository: Repository<University>,
  ) {
    super(universityRepository, 'university');
  }
}
