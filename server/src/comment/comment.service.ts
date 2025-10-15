import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Comment } from './comment.entity';
import { Repository } from 'typeorm';
import { Blog } from '../blog/blog.entity';
import { User } from '../user/user.entity';

@Injectable()
export class CommentService {

    constructor(
        @InjectRepository(Comment)
        private commentTable:Repository<Comment>,

        @InjectRepository(Blog)
        private blogtable:Repository<Blog>,
        
        @InjectRepository(User)
        private usertable:Repository<User>


    ){}




  
  async addComment(blogId: number, userId: number, commentText: string) {
    const blog = await this.blogtable.findOne({ where: { id: blogId } });
    if (!blog) throw new NotFoundException('Blog not found');

    const user = await this.usertable.findOne({ where: {auth:{id:userId}} , relations: ['auth'] });
    if (!user) throw new NotFoundException('User not found');

    const comment = this.commentTable.create({
      blog,
      user,
      comment: commentText,
    });

    return this.commentTable.save(comment);
  }











  async updateComment(commentId: number, userId: number, comment: string) {
    const existing = await this.commentTable.findOne({
      where: { id: commentId, user: { id: userId } },
    });
    if (!existing) throw new Error('Comment not found or unauthorized');

    existing.comment = comment;
    return await this.commentTable.save(existing);
  }



  

  async deleteComment(commentId: number, userId: number) {
    const existing = await this.commentTable.findOne({
      where: { id: commentId, user: { auth:{id:userId} } },
    });
    if (!existing) throw new Error('Comment not found or unauthorized');

    return await this.commentTable.remove(existing);
  }












}
