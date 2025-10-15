import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Blog } from "../blog/blog.entity";
import { User } from "../user/user.entity";

@Entity('review_table')

export class Review{



    @PrimaryGeneratedColumn()
    id:number

    @ManyToOne(()=>Blog,{nullable:false , onDelete:'CASCADE'})
    @JoinColumn({name:'blog_id'})
    blog:Blog;

    @ManyToOne(()=>User,{nullable:false})
    @JoinColumn({name:'user_id'})
    user:User;

    @Column({type:'decimal' ,nullable:false, precision:2 , scale:1})
    rating:number;

    @Column({type:'text' , nullable:false})
    review:string;

    @Column({type:'timestamp' , nullable:false ,default:()=>'CURRENT_TIMESTAMP'})
    reviewed_at:string;


}