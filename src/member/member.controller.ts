import {
  Controller,
  Param,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { MemberService } from './member.service';
import { Member } from './member.entity';
import { BaseCrudController } from '../base/BaseCrudController';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('member')
export class MemberController extends BaseCrudController<Member> {
  constructor(private readonly memberService: MemberService) {
    super(memberService);
  }

  @Post(':id/upload-image')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/members',
        filename: (req, file, cb) => {
          const ext = extname(file.originalname);
          cb(null, `${req.params.id}${ext}`);
        },
      }),
    }),
  )
  async uploadImage(
    @Param('id') id: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const imagePath = `members/${file.filename}`;

    await this.memberService.updateImage(id, imagePath);

    return { imageSrc: imagePath };
  }
}
