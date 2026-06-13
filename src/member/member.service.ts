import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Member } from './member.entity';
import { BaseCrudService } from '../base/BaseCrudService';
import { MemberInstrument } from './member_instrument.entity';

@Injectable()
export class MemberService extends BaseCrudService<Member> {
  constructor(
    @InjectRepository(Member)
    private readonly memberRepository: Repository<Member>,
    @InjectRepository(MemberInstrument)
    private readonly miRepository: Repository<MemberInstrument>,
  ) {
    super(memberRepository, 'member');
  }

  protected async beforeUpdate(
    member: Member,
    data: Partial<Member>,
  ): Promise<void> {
    if (!data.instruments) return;

    // удаляем старые связи
    await this.miRepository.delete({ memberId: member.id });

    // создаём новые
    const links = data.instruments.map((i) =>
      this.miRepository.create({
        memberId: member.id,
        instrumentId: i.instrumentId,
        position: i.position,
        order: i.order,
      }),
    );

    await this.miRepository.save(links);

    delete data.instruments;
  }

  async updateImage(id: number, photoSrc: string) {
    await this.memberRepository.update(id, { photoSrc });
  }
}
