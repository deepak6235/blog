import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Blog } from "../blog/blog.entity";
import { User } from "../user/user.entity";

@Entity('comment_table')

export class Comment{

    @PrimaryGeneratedColumn()
    id:number

    @ManyToOne(()=>Blog,{nullable:false , onDelete:'CASCADE'})
    @JoinColumn({name:'blog_id'})
    blog:Blog;

    @ManyToOne(()=>User,{nullable:false , onDelete:'CASCADE'})
    @JoinColumn({name:'user_id'})
    user:User;

    @Column({type:'text' ,nullable:false})
    comment:string;

    @Column({ type:'timestamp' , nullable:false , default:()=>'CURRENT_TIMESTAMP'})
    commented_at:Date;

}