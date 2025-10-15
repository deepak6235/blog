import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity('blog_table')

export class Blog{
    

    
    @PrimaryGeneratedColumn()
    id:number;

    @Column({nullable:false , type:'varchar' , length:100})
    title:string;

    @Column({nullable:false ,type:'text'})
    description:string

    @Column({nullable:true , type:'varchar' , length:250})
    image:string;

    @Column({nullable:true, type:'varchar', length:50})
    category:string;

    @Column({nullable:false , type:'varchar' ,length:50 })
    stage:string;

    @Column({type:'timestamp' , nullable:false , default:()=>'CURRENT_TIMESTAMP'})
    created_at:Date;

    @Column({type:'timestamp' , nullable:true })
    scheduled_at:Date;
    
}