    import { Column, Entity, NumericType, PrimaryGeneratedColumn } from "typeorm";

    @Entity('auth_table')

    export class Auth{

        @PrimaryGeneratedColumn()
        id:number;

        @Column({ nullable:false, unique:true , type:'varchar' ,length:50 })
        username:string

        @Column({nullable:false,type:'varchar', length:250 })
        password:string;

        @Column({nullable:false,type:'varchar',length:20})
        role:string;

    }