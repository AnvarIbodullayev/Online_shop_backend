import { IsEmail, IsString, MinLength } from "class-validator";

export class signUpDto {
    @IsString()
    @MinLength(1)
    nickname: string;

    @IsEmail()
    email: string;

    @IsString()
    @MinLength(4)
    password: string;
}