import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Cart, cartDocument } from './schemas/cart.schema';
import { Model, Types } from 'mongoose';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateQuantityDto } from './dto/update-quantity.dto';

@Injectable()
export class CartService {
    constructor(
        @InjectModel(Cart.name) private cartModel: Model<cartDocument>
    ) { }

    // 🔥 Agar userda cart bo'lmasa → yaratadi
    async getOrCreateCart(userId: string): Promise<cartDocument> {
        const userObjectId = new Types.ObjectId(userId)

        let cart = await this.cartModel.findOne({ user: userObjectId })

        if (!cart) {
            cart = new this.cartModel({
                user: userObjectId,
                items: [],
                totalPrice: 0,
            })

            await cart.save()
        }

        return cart
    }

    // 🛒 Add product to cart
    async addCart(userId: string, dto: AddToCartDto) {
        const cart = await this.getOrCreateCart(userId)

        const itemIndex = cart.items.findIndex(
            (item) => item.product.toString() === dto.productId
        )

        if (itemIndex > -1) {
            cart.items[itemIndex].quantity += dto.quantity
        } else {
            cart.items.push({
                product: new Types.ObjectId(dto.productId),
                quantity: dto.quantity,
            });
        }

        await this.updateTotalPrice(cart);
        await cart.save()

        return { message: "Product addeed to cart successfuly" }

    }

    // Calculate total price from DB
    async updateTotalPrice(cart: cartDocument) {
        await cart.populate("items.product")

        cart.items = cart.items.filter(item => item.product !== null)

        let total = 0
        cart.items.forEach((item) => {
            const price = item.product["price"];
            total += price * item.quantity
        });

        cart.totalPrice = total;
    }

    // 🔧 Update quantity
    async updateQuantity(userId: string, dto: UpdateQuantityDto) {
        const cart = await this.getOrCreateCart(userId)

        const item = cart.items.find(
            item => item.product.toString() === dto.productId
        )

        if (!item) {
            throw new NotFoundException("Product not found")
        }

        item.quantity = dto.quantity

        await this.updateTotalPrice(cart)
        return cart.save()
    }
    // ❌ Remove item
    async removeProduct(userId: string, productId: string) {
        const cart = await this.getOrCreateCart(userId)

        cart.items = cart.items.filter(
            item => item.product.toString() !== productId
        )

        await this.updateTotalPrice(cart)
        await cart.save()
        return { message: "Product deleted successfuly" }
    }
    // 📗 Get cart (with product info)
    async getCart(userId: string) {
        const userObjectId = new Types.ObjectId(userId)

        return this.cartModel
            .findOne({ user: userObjectId })
            .populate("items.product")
    }
}
