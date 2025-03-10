import { Controller, Get, Post, Body, Patch, Param, Delete, HttpException, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthPayloadDto } from './dto/auth.dto';
import { AuthGuard } from '@nestjs/passport';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @UseGuards(AuthGuard('local')) //esto esta ejecutando el extends que se llama en el strategy
  create(@Body() oAuthLogin: AuthPayloadDto) {    
    const user = this.authService.validateUser(oAuthLogin);

    if (user === null) throw new HttpException('No user found', 401);
    if (user === false) throw new HttpException('Incorrect credentials', 401);

    return user;
  }
}
