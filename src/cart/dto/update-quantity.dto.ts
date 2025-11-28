import { IsNotEmpty, IsString, IsNumber } from "class-validator";

export class UpdateQuantityDto {
    @IsString()
    @IsNotEmpty()
    productId: string;

    @IsNumber()
    quantity: number;
}
