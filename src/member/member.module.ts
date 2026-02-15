import { Module } from '@nestjs/common';
import { MemberService } from './member.service';
import { MemberController } from './member.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Member } from './member.entity';
import { MemberInstrument } from './member_instrument.entity';
import { University } from '../university/university.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Member, MemberInstrument, University])],
  controllers: [MemberController],
  providers: [MemberService],
})
export class MemberModule {}
