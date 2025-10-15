import { Module } from '@nestjs/common';
import { ReviewController } from './review.controller';
import { ReviewService } from './review.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../user/user.entity';
import { Blog } from '../blog/blog.entity';
import { Review } from './review.entity';

@Module({
  imports:[
    TypeOrmModule.forFeature([User,Blog,Review])
  ],
  controllers: [ReviewController],
  providers: [ReviewService],
  exports: [ReviewService]
})
export class ReviewModule {}
