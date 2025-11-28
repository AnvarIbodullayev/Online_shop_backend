import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { Product } from "src/product/schemas/product.schema";

export type CategoryDocument = HydratedDocument<Category>

@Schema({ timestamps: true })
export class Category {
    @Prop({ required: true })
    name: string

    @Prop()
    slug: string

    @Prop()
    parent: string

    @Prop({ type: [Types.ObjectId], ref: "Product", default: [] })
    products: (Types.ObjectId[] | HydratedDocument<Product>)[] // Collectiondagi product _id lari
}

export const CategorySchema = SchemaFactory.createForClass(Category)