import { Controller, Get, Post, Body, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthPayloadDto } from './dto/auth.dto';
import { LocalGuard } from './guards/local.guards';
import { JwtGuard } from './guards/jwt.guards';
import { Request } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // @UseGuards(AuthGuard('local')) //esto esta ejecutando el extends que se llama en el strategy
  @Post('login-test')
  @UseGuards(LocalGuard)
  loginTest(@Body() oAuthLogin: AuthPayloadDto) {  
    const user = this.authService.validateUser(oAuthLogin);

    return user;
  }

  @Post('login')
  @UseGuards(LocalGuard)
  login(@Req() req: Request) {  
    return req.user;
  }

  @Get('status')
  @UseGuards(JwtGuard)
  status(@Req() req: Request) { //para que tenga lo de user, etc hay que instalar type/passport y type/passport-local
    console.log('Auth Controller Status Method');
    console.log(req.user); 
    return 'asdasd';
  }
}
