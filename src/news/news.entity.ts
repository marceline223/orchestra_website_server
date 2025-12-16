import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../base/BaseEntity';

@Entity('news')
export class News extends BaseEntity {
  @Column()
  title: string;

  @Column()
  description: string;

  @Column()
  date: Date;

  @Column({ name: 'photo_src', nullable: true })
  photoSrc: string;
}
