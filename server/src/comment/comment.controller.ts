import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Put, Req, UseGuards } from '@nestjs/common';
import { Comment } from './comment.entity';
import { CommentService } from './comment.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('comment')
export class CommentController {
    constructor(private commentService:CommentService){}




///////user add comment//////////////////////


  @UseGuards(JwtAuthGuard)
  @Post(':blogId')
  async addComment(
    @Param('blogId') blogId: number,
    @Body() body: { comment: string },
    @Req() req ) {
    return this.commentService.addComment(blogId, req.user.id, body.comment);

  }




  ///////////////user update comment/////////////////////

 @UseGuards(JwtAuthGuard)
 @Patch(':commentId')
 updateComment(@Param('commentId') commentId: number, @Req() req, @Body() body) {
   const userId = req.user.id;
   return this.commentService.updateComment(commentId, userId, body.comment);
 }
 


 ///////////user delete comment ///////////

 @UseGuards(JwtAuthGuard)
 @Delete(':commentId')
 deleteComment(@Param('commentId') commentId: number, @Req() req) {
   const userId = req.user.id;
   return this.commentService.deleteComment(commentId, userId);
 }



 




}
