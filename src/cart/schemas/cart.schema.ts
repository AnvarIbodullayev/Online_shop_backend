import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { User } from "src/auth/schemas/user.schema";
import { Product } from "src/product/schemas/product.schema";

export type cartDocument = HydratedDocument<Cart>

@Schema({ timestamps: true })
export class Cart {
    @Prop({ type: Types.ObjectId, ref: "User", required: true })
    user: User | Types.ObjectId

    @Prop({
        type: [{
            product: { type: Types.ObjectId, ref: "Product", required: true },
            quantity: { type: Number, default: 1, min: 1 }
        }],
        default: []
    })
    items: { product: Product | Types.ObjectId; quantity: number }[];

    @Prop({ default: 0 })
    totalPrice: number;
}

export const CartSchema = SchemaFactory.createForClass(Cart)