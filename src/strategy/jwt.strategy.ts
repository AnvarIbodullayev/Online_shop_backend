import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor() {
        super({
            jwtFromRequest: ExtractJwt.fromExtractors([
                (req) => {
                    return req?.cookies?.access_token;
                }
            ]),
            secretOrKey: process.env.JWT_SECRET || "supersecretkey",
        });
    }

    async validate(payload: { sub: string, nickname: string, email: string }) {
        return { userId: payload.sub, nickname: payload.nickname, email: payload.email }
    }
}
