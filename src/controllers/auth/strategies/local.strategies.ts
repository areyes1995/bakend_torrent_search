import { HttpException, Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy } from 'passport-local';
import { AuthService } from "../auth.service";

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
    constructor(private authService: AuthService) {
        super();
    }

    validate(username: string, password: string) {
        console.log('Executing local strategy');
        const user = this.authService.validateUser({username, password});

        if (user === null) throw new HttpException('User not found', 401);
        if (user === false) throw new HttpException('Incorrect credentials', 401);
        // if (user === null) throw new UnauthorizedException();
        return {lol: user};
    }
}