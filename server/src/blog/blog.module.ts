import { Module } from '@nestjs/common';

import { BlogService } from './blog.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Blog } from './blog.entity';
import { BlogController } from './blog.controller';
import { User } from '../user/user.entity';
import { Comment } from '../comment/comment.entity';
import { Like } from '../like/like.entity';
import { Review } from '../review/review.entity';

@Module({
  imports:[
    TypeOrmModule.forFeature([Blog,User,Comment,Like,Review])
  ],
  controllers: [BlogController],
  providers: [BlogService]
})
export class BlogModule {}
