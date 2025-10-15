import { Controller, Get, Post, Param, Body, UseGuards, Req, Delete, Put, Patch } from '@nestjs/common';
import { ReviewService } from './review.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Request } from 'express';


@Controller('review')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}



//////user add review////////////////

  @UseGuards(JwtAuthGuard)
  @Post(':blogId')
  async addReview(
    @Param('blogId') blogId: number,
    @Body() body: { rating: number; review: string },
    @Req() req ) {
    return this.reviewService.addReview(blogId, req.user.id, body.rating, body.review);
  }





  /////admin side //////

  @Get(':blogId/all')
  async admingetReviews(@Param('blogId') blogId: number) {
    return this.reviewService.admingetReviewsByBlog(blogId);
  }




///////////////user update review/////////////////////

  @UseGuards(JwtAuthGuard)
  @Patch(':reviewId')
  updateReview(@Param('reviewId') reviewId: number, @Req() req, @Body() body) {
    const userId = req.user.id;
    return this.reviewService.updateReview(reviewId, userId, body.review, body.rating);
  }




/////////user delete review //////////////

  @UseGuards(JwtAuthGuard)
  @Delete(':reviewId')
  deleteReview(@Param('reviewId') reviewId: number, @Req() req) {
    const userId = req.user.id;
    return this.reviewService.deleteReview(reviewId, userId);
  }






}
