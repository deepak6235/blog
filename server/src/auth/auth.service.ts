import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Auth } from './auth.entity';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs'
import { User } from '../user/user.entity';
import { MailerService } from '@nestjs-modules/mailer';


@Injectable()
export class AuthService {

  private resetCodes: Record<string, { code: number; expires: number }> = {};

constructor(
    @InjectRepository(Auth)
    private authtable : Repository<Auth>,
    private jwtService : JwtService,

    @InjectRepository(User)
    private usertable:Repository<User>,

    private mailerService: MailerService,

){}


async login(username: string, password: string) {

  if (!username || !password) {
    throw new BadRequestException('Username and password are required');
  }
  let auth = await this.authtable.findOne({
    where: { username: username },
  });

  if (!auth) {
    const user = await this.usertable.findOne({
      where: { email: username },
      relations: ['auth'],
    });

    if (!user || !user.auth) {
      throw new UnauthorizedException('Invalid username or email');
    }

    auth = user.auth;
  }

  const isValidPass = await bcrypt.compare(password, auth.password);
  if (!isValidPass) {
    throw new UnauthorizedException('Invalid password');
  }

  const payload = { id: auth.id, username: auth.username, role: auth.role };
  const token = this.jwtService.sign(payload);

  return {
    message: 'Login successful',
    token,
    role: auth.role,
    username: auth.username,
    id: auth.id,
  };
}







async forgotPasswordFlow(email: string, code?: number, newPassword?: string) {
  const user = await this.usertable.findOne({ where: { email }, relations: ['auth'] });
  if (!user) throw new NotFoundException('Email not found');

  if (!code && !newPassword) {
    const generatedCode = Math.floor(100000 + Math.random() * 900000);
    this.resetCodes[email] = { code: generatedCode, expires: Date.now() + 5 * 60 * 1000 }; 

    await this.mailerService.sendMail({
      to: email,
      subject: 'Password Reset Code',
      text: `Your reset code is: ${generatedCode}`,
    });

    return { message: 'Reset code sent to your email' };
  }

  const record = this.resetCodes[email];
  if (!record) throw new BadRequestException('No reset request found for this email');

  if (code && !newPassword) {
    if (record.expires < Date.now()) {
      delete this.resetCodes[email];
      throw new BadRequestException('Reset code expired');
    }
    if (record.code !== Number(code)) throw new BadRequestException('Invalid code');
    return { message: 'Code verified' };
  }

  if (code && newPassword) {
    if (record.expires < Date.now()) {
      delete this.resetCodes[email];
      throw new BadRequestException('Reset code expired');
    }
    if (record.code !== Number(code)) throw new BadRequestException('Invalid code');

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{6,}$/;
    if (!passwordRegex.test(newPassword)) {
      throw new BadRequestException(
        'Password must be at least 6 characters, include 1 uppercase, 1 lowercase, 1 number, and 1 special character',
      );
    }

    const authUser = await this.authtable.findOne({ where: { id: user.auth.id } });
    if (!authUser) throw new NotFoundException('Auth user not found');

    authUser.password = await bcrypt.hash(newPassword, 10);
    await this.authtable.save(authUser);

    await this.mailerService.sendMail({
      to: email,
      subject: 'Password Reset Successfully',
      text: `Your Have reseted Your Account Password Succesfully  `,
    });

    delete this.resetCodes[email];
    return { message: 'Password reset successful' };
  }

  throw new BadRequestException('Invalid request');
}








}
