import { Controller, Get, Param, ParseIntPipe, Post, Req, Request, UseGuards } from '@nestjs/common';
import { LikeService } from './like.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('like')
export class LikeController {
constructor(
    private likeService:LikeService
){}




////////user toggle like //////////

@UseGuards(JwtAuthGuard)
@Post('toggle/:blogId')
async toggleLike(@Param('blogId') blogId: number, @Req() req) {
  const authId = req.user.id;
  console.log(authId,"this is liking user")
  // console.log("useerrrvkjbnkvnke", userId);
  return this.likeService.toggleLike(blogId, authId);
}




 

}