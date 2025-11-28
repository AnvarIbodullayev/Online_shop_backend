import { Type } from "class-transformer";
import { IsArray, IsEmail, IsNotEmpty, IsNumber, IsOptional, isString, IsString, MinLength } from "class-validator";

export class addProductDto {
    @IsNotEmpty()
    @IsString()
    name: string;

    @IsNotEmpty()
    @IsString()
    description: string;

    @IsNotEmpty()
    @IsNumber()
    @Type(() => Number)
    price: number;

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    images: string[];

    @IsNotEmpty()
    @IsArray()
    @IsString({ each: true })
    category: string[];

    @IsOptional()
    @IsString()
    stock: number;

    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    rating: number;

    @IsOptional()
    @IsString()
    sold: number;

    @IsOptional()
    @IsString()
    color: string

    @IsOptional()
    @IsString()
    brand: string

    @IsOptional()
    @IsString()
    country: string

    @IsString()
    sku: string
}