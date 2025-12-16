import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Instrument } from './instrument.entity';
import { Repository } from 'typeorm';
import { BaseCrudService } from '../base/BaseCrudService';

@Injectable()
export class InstrumentService extends BaseCrudService<Instrument> {
  constructor(
    @InjectRepository(Instrument)
    instrumentRepository: Repository<Instrument>,
  ) {
    super(instrumentRepository, 'instrument');
  }
}
