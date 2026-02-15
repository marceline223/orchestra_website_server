import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntity } from '../base/BaseEntity';
import { Member } from '../member/member.entity';

@Entity('university')
export class University extends BaseEntity {
  @Column()
  name: string;

  @Column({ name: 'short_name' })
  shortName: string;

  @OneToMany(() => Member, (m) => m.university)
  members: Member[];
}
