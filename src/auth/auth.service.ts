import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User } from './schemas/user.schema';
import { Model } from 'mongoose';
import { signUpDto } from './dto/signup.dto';
import * as bcrypt from "bcrypt"
import { JwtService } from '@nestjs/jwt';
import { signInDto } from './dto/signin.dto';

@Injectable()
export class AuthService {
    constructor(
        @InjectModel(User.name) private userModel: Model<User>,
        private jwtService: JwtService,
    ) { }


    // signUp
    async signUp(dto: signUpDto) {
        // checking existing user
        const existingUser = await this.userModel.findOne({
            $or: [{ nickname: dto.nickname }, { email: dto.email }]
        })

        if (existingUser) {
            throw new BadRequestException("Nickname or email already in use");
        }

        const hashedPassword = await bcrypt.hash(dto.password, 10)
        const newUser = new this.userModel({
            ...dto,
            password: hashedPassword,
        })

        return newUser.save()
    }

    // signIn
    async signIn(dto: signInDto) {
        // existing user check
        const existingUser = await this.userModel.findOne({
            $or: [{ email: dto.email }]
        })
        if (!existingUser) {
            throw new UnauthorizedException("Invalid credentials");
        }

        // checking password
        const isValidPassword = await bcrypt.compare(dto.password, existingUser.password)
        if (!isValidPassword) {
            throw new UnauthorizedException("Invalid credentials ")
        }

        const tokens = await this.generateToken(existingUser._id.toString(), existingUser.nickname, dto.email);

        const safeInfoUser = { userId: existingUser._id, nickname: existingUser.nickname, email: existingUser.email }


        return { ...tokens, user: safeInfoUser }
    }

    // generate token
    async generateToken(userId: string, nickname: string, email: string) {
        const payload = { sub: userId, nickname: nickname, email: email }

        const access_token = await this.jwtService.signAsync(payload, {
            expiresIn: "1d",
        });

        const refresh_token = await this.jwtService.signAsync(payload, {
            expiresIn: "7d",
        });

        return { access_token, refresh_token }
    }

    // verify Refresh Token
    async verifyRefreshToken(token: string) {
        try {
            return await this.jwtService.verifyAsync(token)
        } catch (e) {
            throw new UnauthorizedException("Invalid refresh token");
        }
    }

    // generate Access Token
    async generateAccessToken(userId: string, nickname: string, email: string) {
        const payload = { sub: userId, nickname: nickname, email: email };
        return await this.jwtService.signAsync(payload, { expiresIn: "1d" });
    }
}