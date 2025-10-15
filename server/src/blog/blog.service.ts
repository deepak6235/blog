import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../user/user.entity';
import { Blog } from '../blog/blog.entity';
import { Comment } from '../comment/comment.entity';
import { Like } from '../like/like.entity';
import { Review } from '../review/review.entity';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class BlogService {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Blog) private blogRepo: Repository<Blog>,
    @InjectRepository(Comment) private commentRepo: Repository<Comment>,
    @InjectRepository(Like) private likeRepo: Repository<Like>,
    @InjectRepository(Review) private reviewRepo: Repository<Review>,
  ) {}

  async getHomeData(
    userId: number,
    category?: string,
    fromDate?: string,
    toDate?: string,
    search?: string,
  ) {
    const profile = await this.userRepo.findOne({
      where: { auth:{id:userId} },
      select: ['id', 'name', 'email'],
    });
  
    const query = this.blogRepo.createQueryBuilder('blog')
      .where('blog.stage = :stage', { stage: 'published' });
  

    if (category) {
      query.andWhere('blog.category = :category', { category });
    }
    console.log(category)
  
    if (fromDate && toDate) {
      query.andWhere('DATE(blog.created_at) BETWEEN :fromDate AND :toDate', { fromDate, toDate });
    }

    if (search) {
      query.andWhere('(LOWER(blog.title) LIKE LOWER(:search) OR LOWER(blog.description) LIKE LOWER(:search))', {
        search: `%${search}%`,
      });
    }
    console.log(search)

  
  
    const blogs = await query
      .orderBy('blog.created_at', 'DESC')
      .getMany();


    // console.log(blogs)
  
    const blogData = await Promise.all(
      blogs.map(async (blog) => {
        const commentCount = await this.commentRepo.count({ where: { blog: { id: blog.id } } });

        const likeCount = await this.likeRepo.count({ where: { blog: { id: blog.id } } });

        const userLiked = !!(await this.likeRepo.findOne({ where: { blog: { id: blog.id }, user: { auth:{id:userId}} } }));

        const reviews = await this.reviewRepo.find({ where: { blog: { id: blog.id } } });
        const avgRating =
          reviews.length > 0
            ? reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length
            : 0;
  
        return {
          ...blog,
          commentCount,
          likeCount,
          userLiked,
          avgRating,
        };
      }),
    );
  
    return { profile, blogs: blogData };
  }
  


  async getBlogDetails(blogId: number, userId: number) {
    const blog = await this.blogRepo.findOne({ where: { id: blogId } });
  
    const reviews = await this.reviewRepo.find({
      where: { blog: { id: blogId } },
      relations: ['user'],
    });
  
    const comments = await this.commentRepo.find({
      where: { blog: { id: blogId } },
      relations: ['user'],
    });
  
    const userReview = await this.reviewRepo.find({
      where: { blog: { id: blogId }, user: {auth: {id:userId}} },
    });
  
    const userComments = await this.commentRepo.find({
      where: { blog: { id: blogId }, user: {auth:{id:userId}} },
    });
  
    const likes = await this.likeRepo.find({ where: { blog: { id: blogId } } });
    const likesCount = { [blogId]: likes.length };
  
    const userLiked = await this.likeRepo.find({ where: { user: {auth:{id:userId}} }, relations: ['blog'] });
    const likedBlogs = userLiked.map((like) => like.blog.id);
  
    return {
      blog,
      reviews,
      comments,
      userReview,
      userComments,
      likedBlogs,
      likesCount,
    };
  }
  



  async getAllBlogsForAdmin(filters: any): Promise<any[]> {
    const query = this.blogRepo.createQueryBuilder('blog');

    if (filters.stage && filters.stage !== 'all') {
      query.andWhere('blog.stage = :stage', { stage: filters.stage });
    }

    if (filters.category && filters.category !== 'all') {
      query.andWhere('blog.category = :category', { category: filters.category });
    }

    if (filters.fromDate && filters.toDate) {
      query.andWhere('DATE(blog.created_at) BETWEEN :fromDate AND :toDate', {
        fromDate: filters.fromDate,
        toDate: filters.toDate,
      });
    }


    if (filters.search && filters.search.trim() !== '') {
      query.andWhere(
        '(LOWER(blog.title) LIKE LOWER(:search) OR LOWER(blog.description) LIKE LOWER(:search))',
        { search: `%${filters.search.toLowerCase()}%` },
      );
    }
    

    const blogs = await query.getMany();

    const blogsWithDetails = await Promise.all(
      blogs.map(async (blog) => {
        const likes = await this.likeRepo.find({ where: { blog: { id: blog.id } }, relations: ['user'] });
        const comments = await this.commentRepo.find({ where: { blog: { id: blog.id } }, relations: ['user'] });
        const reviews = await this.reviewRepo.find({ where: { blog: { id: blog.id } }, relations: ['user'] });

        const avgRating =
          reviews.length > 0
            ? reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length
            : 0;
      

        return {
          ...blog,
          likeCount: likes.length,
          likes: likes.map((l) => ({ user: l.user })),
          commentCount: comments.length,
          comments: comments.map((c) => ({ id: c.id, user: c.user, comment: c.comment })),
          avgRating,
          reviews: reviews.map((r) => ({ id: r.id, user: r.user, rating: r.rating, review: r.review })),
        };
      }),
    );

    return blogsWithDetails;
  }






  async deleteBlog(id: number): Promise<void> {
    const blog = await this.blogRepo.findOne({ where: { id } });
    if (!blog) throw new NotFoundException('Blog not found');
    blog.stage = 'deleted'
    await this.blogRepo.save(blog)
  }
  





  async GetBlogById(id:number):Promise<Blog>{
    const blog = await this.blogRepo.findOne({where:{id}});

    if (!blog) {
      throw new NotFoundException(`blog not found ${id}`);
    }
    console.log(blog)
  
    return blog;
  }



  async updateBlog(id:number,updatedBlog:Partial<Blog>):Promise<Blog>{
    const blog = await this.blogRepo.findOne({where:{id}})
  
  
    if(!blog){
      throw new NotFoundException(`no blog found: ${id}`)
      
    }
    console.log("svkndjnavk")
    Object.assign(blog,updatedBlog)
  
    await this.blogRepo.save(blog)
  
    return blog;
  }
  

  @Cron(CronExpression.EVERY_10_SECONDS)
  async publishScheduledPosts(){
    console.log('check shld')
    const now = new Date();
  
    const postsToPublish  = await this.blogRepo.find({
      where :{stage:'scheduled'},
    })
    for (const post of postsToPublish ) {
      if (post.scheduled_at && new Date(post.scheduled_at) <= now){
        post.stage = 'published';
        await this.blogRepo.save(post);
        console.log(`scheduled ${post.title} published `)
      }
    }
  }

  

  async CreateBlog(BlogData:Partial<Blog>): Promise<Blog> {
    const blog = this.blogRepo.create(BlogData);
    return await this.blogRepo.save(blog)
   }











   async getBlogSingleById(blogId: number) {
    const blog = await this.blogRepo.findOne({ where: { id: blogId } });
    if (!blog) {
      throw new NotFoundException('Blog not found');
    }

    const likes = await this.likeRepo.find({
      where: { blog: { id: blog.id } },
      relations: ['user'],
    });

    const comments = await this.commentRepo.find({
      where: { blog: { id: blog.id } },
      relations: ['user'],
    });

    const reviews = await this.reviewRepo.find({
      where: { blog: { id: blog.id } },
      relations: ['user'],
    });

    const avgRating =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length
        : 0;

    return {
      ...blog,
      likeCount: likes.length,
      likes: likes.map((l) => ({ user: l.user })),
      commentCount: comments.length,
      comments: comments.map((c) => ({ id: c.id, user: c.user, comment: c.comment })),
      avgRating,
      reviews: reviews.map((r) => ({ id: r.id, user: r.user, rating: r.rating, review: r.review })),
    };
  }




}
