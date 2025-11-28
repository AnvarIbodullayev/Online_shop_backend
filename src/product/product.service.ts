import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Product } from './schemas/product.schema';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { addProductDto } from './dto/addProduct.dto';
import { Category } from 'src/category/schemas/category.schema';

@Injectable()
export class ProductService {
    constructor(
        @InjectModel(Product.name) private productModel: Model<Product>,
        @InjectModel(Category.name) private categoryModel: Model<Category>,
        @Inject("REDIS") private redis: any,
    ) { }

    // add product
    async addProduct(dto: addProductDto, files: Express.Multer.File[]) {
        const newProduct = new this.productModel({
            ...dto
        })

        await newProduct.save()

        if (dto.category && Array.isArray(dto.category)) {
            for (const categoryId of dto.category) {
                await this.categoryModel.findByIdAndUpdate(categoryId, {
                    $push: { products: newProduct._id }
                });
            }
        }

        return { message: "Product added successfuly" }
    }

    // get all products
    async getAllProducts() {
        const products = await this.productModel.find().exec();

        return { message: "All products came", products };
    }

    // get a product
    async getOneProduct(productId: string) {
        const product = await this.productModel.findById(productId)
        if (!product) throw new NotFoundException("Product not found")

        return { message: "Product came", product }
    }

    // search products
    async searchProducts(query: string) {
        const cacheKey = `search:${query}`;

        // 1) Redisdan tekshiramiz
        const cached = await this.redis.get(cacheKey);
        if (cached) {
            return JSON.parse(cached)
        }

        // 2) MongoDBdan qidirish
        const result = await this.productModel
            .find({
                name: { $regex: query, $options: "i" },
            })
            .limit(20)
            .lean();

        // 3) Natijani 60 soniyaga Redisga cache qilish
        await this.redis.set(cacheKey, JSON.stringify(result), "EX", 60);

        return result
    }

    // autocomplete
    async autocomplete(query: string) {
        const cacheKey = `auto:${query}`

        const cached = await this.redis.get(cacheKey)
        if (cached) return JSON.parse(cached);

        let suggestions = await this.productModel
            .find(
                { $text: { $search: query } },
                { score: { $meta: "textScore" } }
            )
            .sort({ score: { $meta: "textScore" } })
            .limit(4)
            .lean()

        // Agar $text hech narsa topmasa → regex qidiruv
        if (suggestions.length === 0) {
            suggestions = await this.productModel
                .find({
                    name: { $regex: query, $options: "i" },
                })
                .limit(4)
                .lean()
        }

        await this.redis.set(cacheKey, JSON.stringify(suggestions), "EX", 30)

        return suggestions
    }
}
