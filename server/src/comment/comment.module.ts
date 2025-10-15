import { Module } from '@nestjs/common';
import { CommentController } from './comment.controller';
import { CommentService } from './comment.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Comment } from './comment.entity';
import { Blog } from '../blog/blog.entity';
import { User } from '../user/user.entity';

@Module({
  imports:[
TypeOrmModule.forFeature([Comment,Blog,User])
  ],
  controllers: [CommentController],
  providers: [CommentService],
  exports:[CommentService]
})
export class CommentModule {}
