import { Module } from '@nestjs/common';
import { MemberService } from './member.service';
import { MemberController } from './member.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Member } from './member.entity';
import { MemberInstrument } from './member_instrument.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Member, MemberInstrument])],
  controllers: [MemberController],
  providers: [MemberService],
})
export class MemberModule {}
