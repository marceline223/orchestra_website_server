import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from '../base/BaseEntity';
import { MemberInstrument } from './member_instrument.entity';
import { University } from '../university/university.entity';

export type Gender = 'M' | 'F';

@Entity('member')
export class Member extends BaseEntity {
  @Column({ name: 'last_name' })
  lastName: string;

  @Column({ name: 'first_name' })
  firstName: string;

  @Column({ nullable: true })
  surname: string;

  @Column({ type: 'char', length: 1, nullable: true })
  gender: Gender;

  @Column()
  birthday: Date;

  @OneToMany(() => MemberInstrument, (mi) => mi.member, {
    cascade: ['insert', 'update'],
    orphanedRowAction: 'delete',
  })
  instruments: MemberInstrument[];

  @ManyToOne(() => University, (u) => u.members)
  @JoinColumn({ name: 'university_id' })
  university: University;

  @Column({ nullable: true })
  department: string;

  @Column({ nullable: true })
  group: string;

  @Column({ nullable: true })
  year: number;

  @Column({ nullable: true })
  degree: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  email: string;

  @Column({ name: 'link_vk', nullable: true })
  linkVK: string;

  @Column({ name: 'link_tg', nullable: true })
  linkTG: string;

  @Column({ name: 'photo_src', nullable: true })
  photoSrc: string;

  @Column({ name: 'is_candidate' })
  isCandidate: boolean;

  @Column({ name: 'active' })
  isActive: boolean;

  @Column({ name: 'graduated' })
  isGraduated: boolean;

  @Column({ name: 'join_date' })
  joinDate: Date;

  @Column({ name: 'leave_date' })
  leaveDate: Date;
}
