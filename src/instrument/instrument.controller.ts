import { Controller } from '@nestjs/common';
import { InstrumentService } from './instrument.service';
import { BaseCrudController } from '../base/BaseCrudController';
import { Instrument } from './instrument.entity';

@Controller('instrument')
export class InstrumentController extends BaseCrudController<Instrument> {
  constructor(instrumentService: InstrumentService) {
    super(instrumentService);
  }
}
