import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './user.entity';
import { In, Repository } from 'typeorm';
import { Auth } from '../auth/auth.entity';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs'
import { Like } from '../like/like.entity';
import { Comment } from '../comment/comment.entity';
import { Review } from '../review/review.entity';
import { Blog } from '../blog/blog.entity';


@Injectable()
export class UserService {

    constructor(
        @InjectRepository(User)
        private usertable :Repository<User>,

        @InjectRepository(Auth)
        private authtable : Repository<Auth>,

        @InjectRepository(Like)
        private liketable:Repository<Like>,

        @InjectRepository(Comment)
        private commenttable:Repository<Comment>,

        @InjectRepository(Review)
        private reviewtable:Repository<Review>,

        @InjectRepository(Blog)
        private blogtable:Repository<Blog>,



        private jwtService :JwtService,
    ){}


    

async register (body:{
    username:string,
    password:string,
    name:string,
    email:string,
    phone:string,
    age:number,
}){
    const {username,password,name,email,phone,age} = body;

    const existsuser = await this.authtable.findOne({where:{username}})
    if (existsuser){
        throw new BadRequestException('username already exist')
    }
     
    const hashedpass = await bcrypt.hash(password,10)

    const auth = this.authtable.create({
        username,
        password:hashedpass,
        role:'user'
    })

    await this.authtable.save(auth)




    const user = this.usertable.create({
        name,
        email,
        phone,
        age,
        auth:auth,

    })

    await this.usertable.save(user)


    const payload = {username:auth.username,role:auth.role}
    const token = this.jwtService.sign(payload)

    return {
        user,
        token
    }



}




async getProfile(userId: number) {
  const user = await this.usertable.findOne({
    where : { auth:{id:userId} },
    relations: ['auth'],
  });

  if (!user) throw new UnauthorizedException('User not found');

  const profile = {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    age: user.age,
    username: user.auth.username, 
  };

  return profile;
}








async updateProfile(userId: number, updateData: Partial<User> & { username?: string }) {
  const user = await this.usertable.findOne({
    where: { auth:{id:userId} },
    relations: ['auth'],  
  });

  if (!user) throw new UnauthorizedException('User not found');

  const { username, ...userFields } = updateData;
  Object.assign(user, userFields);
  await this.usertable.save(user);

  if (username) {
    user.auth.username = username;
    await this.authtable.save(user.auth);
  }

  return {
    ...user,
    username: user.auth.username,
  };
}


async changePassword(userId: number, currentPassword: string, newPassword: string) {
  const user = await this.usertable.findOne({
    where: { auth:{id:userId} },
    relations: ['auth'],
  });

  if (!user) throw new UnauthorizedException('User not found');

  const valid = await bcrypt.compare(currentPassword, user.auth.password);
  if (!valid) throw new UnauthorizedException('Current password is incorrect');

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  user.auth.password = hashedPassword;
  await this.authtable.save(user.auth);

  return { message: 'Password changed successfully' };
}



async getUserById(id: number): Promise<User> {
  const user = await this.usertable.findOne({ where: { id },relations: ['auth'], });
  if (!user) throw new Error('User not found');
  return user;
}






///////////////////////////////////////////////////







async getUsersWithActivity(search?: string) {
  let query = this.usertable.createQueryBuilder('user')
    .leftJoinAndSelect('user.auth', 'auth');

  if (search) {
    query = query.where(
      'LOWER(user.name) LIKE LOWER(:search) OR LOWER(user.email) LIKE LOWER(:search) OR LOWER(auth.username) LIKE LOWER(:search)',
      { search: `%${search}%` },
    );
  }

  const users = await query.getMany();

  const blogs = await this.blogtable.find();
  const blogsAvgRating: Record<number, number> = {};
  for (const blog of blogs) {
    const reviews = await this.reviewtable.find({ where: { blog: { id: blog.id } } });
    blogsAvgRating[blog.id] =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length
        : 0;
  }

  const usersWithActivity = await Promise.all(
    users.map(async (user) => {
      const likedBlogs = await this.liketable.find({
        where: { user: { id: user.id } },
        relations: ['blog'],
      });

      const commentedBlogs = await this.commenttable.find({
        where: { user: { id: user.id } },
        relations: ['blog'],
      });

      return {
        user,
        activity: {
          likedBlogs,
          commentedBlogs,
          blogsAvgRating, 
        },
      };
    }),
  );

  return { users: usersWithActivity };
}










}
