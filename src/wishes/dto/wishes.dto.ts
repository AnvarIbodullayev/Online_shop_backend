import { IsNotEmpty, IsString } from "class-validator";

export class wishesDto {
    @IsNotEmpty()
    @IsString()
    productId: string
}