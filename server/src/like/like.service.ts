import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Like } from './like.entity';
import { Blog } from '../blog/blog.entity';
import { User } from '../user/user.entity';

@Injectable()
export class LikeService {
constructor(
    @InjectRepository(Like)
    private likeTable : Repository<Like>,

    @InjectRepository(Blog)
    private blogTable :Repository<Blog>,

    @InjectRepository(User)
    private userTable:Repository<User>
){}



async toggleLike(blogId: number, authId: number) {
    const user = await this.userTable.findOne({
      where: { auth: { id: authId } },
      relations: ['auth'],
    });
  
    if (!user) {
      throw new Error('User not found for this auth ID');
    }
  
    const existingLike = await this.likeTable.findOne({
      where: {
        blog: { id: blogId },
        user: { id: user.id },
      },
      relations: ['blog', 'user'],
    });
  
    if (existingLike) {
      await this.likeTable.remove(existingLike);
      return { liked: false };
    } else {
      const newLike = this.likeTable.create({
        blog: { id: blogId },
        user: { id: user.id },
      });
  
      await this.likeTable.save(newLike);
      return { liked: true };
    }
  }
  





}






