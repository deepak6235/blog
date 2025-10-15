import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Code } from 'typeorm';

@Controller('auth')
export class AuthController {
    constructor(private authService:AuthService) {}




//////login code ////////////////////

@Post('login')
async login(@Body() body: {username:string,password:string}){
    return this.authService.login(body.username, body.password);
}

////////////////user forget password////////////////////

@Post('forgot-password')
async forgotPassword(@Body() body: { email: string; code?: number; newPassword?: string }) {
  return this.authService.forgotPasswordFlow(body.email, body.code, body.newPassword);
}



}
