import { Schema, Prop, SchemaFactory } from "@nestjs/mongoose"
import { Type } from "class-transformer"
import { IsNumber, IsString } from "class-validator"
import { HydratedDocument, Types } from "mongoose"

export type ProductDocument = HydratedDocument<Product>

@Schema()
export class Option {
    @Prop({ required: true })
    color: string;

    @Prop({ required: true })
    sku: string;

    @Prop({ type: Object, default: { s: 0, m: 0, l: 0 } })
    size: {
        s: number;
        m: number;
        l: number;
    };
}
export const OptionSchema = SchemaFactory.createForClass(Option);

@Schema()
export class Variant {
    @Prop({ type: [String], default: [] })
    images: string[];

    @Prop({ type: [OptionSchema], default: [] })
    options: Option[];
}
export const VariantSchema = SchemaFactory.createForClass(Variant);

@Schema({ timestamps: true })
export class Product {
    @Prop({ required: true, index: true })
    name: string;

    @Prop({ required: true })
    description: string;

    @Prop({ required: true })
    price: number;

    @Prop({ type: [VariantSchema], default: [] })
    variants: Variant[];

    @Prop({ type: Number, default: 0 })
    @IsNumber()
    @Type(() => Number)
    rating: number;

    @Prop({ default: 0 })
    @IsNumber()
    @Type(() => Number)
    sold: number;

    @Prop({ required: false })
    brand: string;

    @Prop({ required: false })
    country: string;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
ProductSchema.index({
    name: "text",
    brand: "text"
})