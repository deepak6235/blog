import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Blog } from "../blog/blog.entity";
import { User } from "../user/user.entity";



@Entity('like_table')

export class Like{

    @PrimaryGeneratedColumn()
    id:number;

    @ManyToOne(()=>Blog,{nullable:false,onDelete:'CASCADE'})
    @JoinColumn({name:'blog_id'})
    blog:Blog;

    @ManyToOne(()=>User,{nullable:false,onDelete:'CASCADE'})
    @JoinColumn({name:'user_id'})
    user:User;
    

    
}