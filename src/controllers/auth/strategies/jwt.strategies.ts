import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor() {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: process.env.SECRET_PASSPORT || '',
        });
    }

    async validate(payload: any) { // Aquí defines qué datos del payload del token quieres devolver
        // console.log('Inside JWT strategy Validate', payload);
        return payload;
    }

}