import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { Auth } from '../auth/auth.entity';
import { JwtModule } from '@nestjs/jwt';
import { Like } from '../like/like.entity';
import { Comment } from '../comment/comment.entity';
import { Review } from '../review/review.entity';
import { Blog } from '../blog/blog.entity';

@Module({
  imports:[
    TypeOrmModule.forFeature([User,Auth,Comment,Like,Review,Blog]),
    JwtModule.register({
      secret: 'yourSecretKeyHere',
      signOptions: { expiresIn: '1h' },
    })
  ],
  providers: [UserService],
  controllers: [UserController],
  exports:[TypeOrmModule,UserService]
})
export class UserModule {}
