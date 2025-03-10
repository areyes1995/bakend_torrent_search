import { Injectable } from '@nestjs/common';
import { AuthPayloadDto } from './dto/auth.dto';
import { JwtService } from '@nestjs/jwt';


const fakeUsers = [
  {
    id: 1,
    username: 'test',
    password: 'test',
  },
  {
    id: 2,
    username: 'areyes',
    password: 'areyes',
  }    
]

@Injectable()
export class AuthService {
  
  constructor(private jwtService: JwtService) {}

  validateUser({username, password}: AuthPayloadDto) {
    const findUser = fakeUsers.find(item => item.username === username);
    
    if (!findUser) return null;

    if (password === findUser.password) {
      const { password, ...user } = findUser;
      return this.jwtService.sign(user);
    }

    return false;
  }
}
