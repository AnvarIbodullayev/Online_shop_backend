import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { User } from "src/auth/schemas/user.schema";

export type wishesDocument = HydratedDocument<Wishes>

@Schema({ timestamps: true })
export class Wishes {
    @Prop({ type: Types.ObjectId, ref: "User", required: true })
    user: User | Types.ObjectId;

    @Prop({ type: [{ type: Types.ObjectId, ref: "Product" }], default: [] })
    products: Types.ObjectId[];
}

export const WishesSchema = SchemaFactory.createForClass(Wishes)