import { Controller } from '@nestjs/common';
import { MemberService } from './member.service';
import { Member } from './member.entity';
import { BaseCrudController } from '../base/BaseCrudController';

@Controller('member')
export class MemberController extends BaseCrudController<Member> {
  constructor(memberService: MemberService) {
    super(memberService);
  }
}
