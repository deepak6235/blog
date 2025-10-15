import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BlogService } from './blog.service';
import { Blog } from './blog.entity';
import { diskStorage } from 'multer';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('homeData')

export class BlogController {
  constructor(private homeService: BlogService) {}


//////////////////////user hom page details/////////////////

  @UseGuards(JwtAuthGuard)
  @Get()
  async getHomeData(
    @Req() req,
    @Query('category') category?: string,
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
    @Query('search') search?: string,
  ) {
    const userId = req.user.id;
    return this.homeService.getHomeData(userId, category, fromDate, toDate,search);
  }




//////get a single blog details for user////////////

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getBlogDetails(@Param('id') id: number, @Req() req) {
    console.log(req)
    const userId = req.user.id; 
    return this.homeService.getBlogDetails(id, userId);
  }


/////////////////////////fetch all data for admin hom page/////////////////////////

  @Get('all/data')
  async getAllBlogsForAdmin(@Query() query: any) {
    return this.homeService.getAllBlogsForAdmin(query);
  }


/////////////////////////admin delete blog/////////////////////

  @Patch('blog/:id')
  async deleteBlog(@Param('id') id: number) {
    await this.homeService.deleteBlog(id);
    return { message: 'Blog deleted successfully' };
  }
  




/////////////////admin view blog details  in update page//////////////

 @Get('viewupdate/:bid')
  async GetBlogById(@Param('bid') id:number): Promise<Blog> {
    return await this.homeService.GetBlogById(id);
  }



///////////////admin update blog /////////////////////


@Patch('update/:id')
@UseInterceptors(FileInterceptor('image',({
  
  storage: diskStorage({
    destination:'./uploads',
    filename:(req,file,cb)=>{
        const safeName = file.originalname.replace(/\s+/g, '-');
        const imagename = Date.now() + '-' + safeName;
        cb(null, imagename);
    }

  })
})))
async updateBlog(
  @Param('id') id: number,
  @UploadedFile() file:Express.Multer.File,
  @Body() updatedData: any,
): Promise<Blog> {
  console.log("Updating blog ID:", id);
  console.log("Body:", updatedData);

  if (file){
    console.log('yeeesss')
    updatedData.image = file.filename
  }
  console.log('nooooo')

  return await this.homeService.updateBlog(id,updatedData)
}



///////////admin add blog ///////////////////


@Post()
@UseInterceptors(FileInterceptor('image',({
  storage: diskStorage({
    destination:'./uploads',
    filename:(req,file,cb)=>{
        const safeName = file.originalname.replace(/\s+/g, '-');
        const imagename = Date.now() + '-' + safeName;
        cb(null, imagename);
    }
  })
})))
async AddBlog(
  @Body() body : Partial<Blog>,
  @UploadedFile() file : Express.Multer.File,
) :Promise<Blog> {

  if (file) {
    body.image = file.filename;
  }

  const newBlog = await this.homeService.CreateBlog(body)
  return newBlog

}

///////////////////admin view single blog/////////////////////////


@Get('blog/:id')
async getBlogSingleById(@Param('id', ParseIntPipe) id: number) {
  return await this.homeService.getBlogSingleById(id);
}




}
