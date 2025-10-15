import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Review } from './review.entity';
import { Repository } from 'typeorm';
import { Blog } from '../blog/blog.entity';
import { User } from '../user/user.entity';

@Injectable()
export class ReviewService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepo: Repository<Review>,
    @InjectRepository(Blog)
    private readonly blogRepo: Repository<Blog>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}




  async addReview(blogId: number, userId: number, rating: number, reviewText: string) {
    const blog = await this.blogRepo.findOne({ where: { id: blogId } });
    if (!blog) throw new NotFoundException('Blog not found');

    const user = await this.userRepo.findOne({ where: { auth:{id:userId} }, relations: ['auth'] });
    if (!user) throw new NotFoundException('User not found');


    const isReviewed  = await this.reviewRepo.findOne({where :{user:{auth:{id:userId}} , blog:{id:blogId}} })

    if (isReviewed){
      throw new ConflictException('already reviewd')
    }

    const review = this.reviewRepo.create({
      blog,
      user,
      rating,
      review: reviewText,

    });
    return this.reviewRepo.save(review);


  }




  async admingetReviewsByBlog(blogId: number) {

    return this.reviewRepo.find({
      where: { blog: { id: blogId } },
      relations: ['user'],
      order: { reviewed_at: 'DESC' },
    });
  }










  async updateReview(reviewId: number, userId: number, review: string, rating: number) {
    const existing = await this.reviewRepo.findOne({
      where: { id: reviewId, user: { auth : {id:userId}} },
    });
    if (!existing) throw new Error('Review not found or unauthorized');

    existing.review = review;
    existing.rating = rating;
    return await this.reviewRepo.save(existing);
  }


  

  async deleteReview(reviewId: number, userId: number) {
    const existing = await this.reviewRepo.findOne({
      where: { id: reviewId, user: { auth:{id:userId} } },
    });
    if (!existing) throw new Error('Review not found or unauthorized');

    return await this.reviewRepo.remove(existing);
  }



}
