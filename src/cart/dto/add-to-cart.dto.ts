import { IsNotEmpty, IsString, IsNumber } from "class-validator";

export class AddToCartDto {
    @IsNotEmpty()
    @IsString()
    productId: string;

    @IsNumber()
    quantity: number;
}