import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Category, CategoryDocument } from './schemas/category.schema';
import { Model, Types } from 'mongoose';
import { Product, ProductDocument } from 'src/product/schemas/product.schema';

@Injectable()
export class CategoryService {
    constructor(
        @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
        @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    ) { }

    // Category yaratish yoki topish
    async createOrGetCategory(name: string) {
        let category = await this.categoryModel.findOne({ name })
        if (!category) {
            category = await this.categoryModel.create({ name, products: [] })
        }
        return category;
    }

    // Barcha categorylarni olish
    async getAllCategories() {
        return this.categoryModel.find().exec();
    }

    // Ma'lum category va uning products larini olish
    async getCategoryWithProducts(categoryId: string, query?: {
        brand?: string | string[],
        price_min?: number,
        price_max?: number,
        country?: string | string[],
        color?: string | string[],
    }) {
        const category = await this.categoryModel.findById(categoryId).populate("products").lean()
        if (!category) throw new NotFoundException("Category not found")

        let products = category.products as ProductDocument[];
        // console.log("products: ", products);

        // Filter query bo'lsa, productsni filtrlaymiz
        if (query) {
            if (query.color) {
                const colors = Array.isArray(query.color) ? query.color : query.color.split(",")
                if (query.color) {
                    const colors = Array.isArray(query.color)
                        ? query.color
                        : query.color.split(",");

                    products = products.filter(c =>
                        c.variants.some(variant =>
                            variant.options.some(option => colors.includes(option.color))

                        )
                    );

                }
            }
            if (query.brand) {
                const brands = Array.isArray(query.brand) ? query.brand : query.brand.split(",")
                products = products.filter(c => brands.includes(c.brand))
            }
            if (query.price_min !== undefined) {
                products = products.filter(c => c.price >= query.price_min!)
            }
            if (query.price_max !== undefined) {
                products = products.filter(c => c.price <= query.price_max!)
            }
            if (query.country) {
                const countries = Array.isArray(query.country) ? query.country : query.country.split(",")
                products = products.filter(c => countries.includes(c.country))
            }
        }

        // Faqat filtrlangan productsni qaytarish
        return { ...category, products }

    }

    // Categoryga Product qo‘shish
    // keyinchalik

    // seeds import
    async importCategories(categories: { name: string, slug: string, parent: string }[]) {
        let created = 0;
        for (const c of categories) {
            const exists = await this.categoryModel.findOne({ name: c.name });
            if (!exists) {
                await this.categoryModel.create({
                    name: c.name,
                    slug: c.slug,
                    parent: c.parent,
                    products: []
                });
                created++;
            }
        }
        return { created };
    }
}
