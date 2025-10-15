import { Module, OnModuleInit } from '@nestjs/common';

import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { UserModule } from './user/user.module';
import { BlogModule } from './blog/blog.module';

import { LikeModule } from './like/like.module';
import { CommentModule } from './comment/comment.module';
import { ReviewModule } from './review/review.module';

import { Review } from './review/review.entity';
import { User } from './user/user.entity';
import { Like } from './like/like.entity';
import { Blog } from './blog/blog.entity';
import { Comment } from './comment/comment.entity';

import { AuthModule } from './auth/auth.module';
import { Auth } from './auth/auth.entity';
import { ConfigModule } from '@nestjs/config';
import { MailerModule } from '@nestjs-modules/mailer';



@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type:'mysql',
      host:'localhost',
      port:3306,
      username:'root',
      password:'123456789',
      database:'blogapp',
      entities:[Blog,Comment,Like,Review,User,Auth],
      synchronize: true,
    }),
  ScheduleModule.forRoot(),


  MailerModule.forRoot({
    transport: {
      host: 'smtp.gmail.com',
      port: 587,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    },
    defaults: {
      from: '"Blog app" <no-reply@blogapp.com>',
    },
  }),

  UserModule,
  BlogModule,
  LikeModule,
  CommentModule,
  ReviewModule,
  AuthModule,

  ],
})

export class AppModule implements OnModuleInit {
  constructor(private dataSource: DataSource) {}

  onModuleInit() {
    console.log('Database connected');
  }
}

  

