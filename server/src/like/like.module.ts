import { Module } from '@nestjs/common';
import { LikeController } from './like.controller';
import { LikeService } from './like.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Like } from './like.entity';
import { Blog } from '../blog/blog.entity';
import { User } from '../user/user.entity';

@Module({
  imports:[
    TypeOrmModule.forFeature([Like,Blog,User])
  ],
  controllers: [LikeController],
  providers: [LikeService],
  exports:[LikeService]
})
export class LikeModule {}
