import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Wishes, wishesDocument } from './schemas/wishes.schema';
import { Model, Types } from 'mongoose';
import { wishesDto } from './dto/wishes.dto';

@Injectable()
export class WishesService {
    constructor(
        @InjectModel(Wishes.name) private wishesModel: Model<wishesDocument>
    ) { }

    // get wishes
    async getWishes(userId: string) {
        const userObjectId = new Types.ObjectId(userId);

        const wishes = await this.wishesModel
            .findOne({ user: userObjectId })
            .populate("products")

        return { products: wishes?.products || [] }
    }

    // add to wishes
    async getOrCreateWishes(userId: string): Promise<wishesDocument> {
        const userObjectId = new Types.ObjectId(userId)

        let wishes = await this.wishesModel.findOne({ user: userObjectId })

        if (!wishes) {
            wishes = new this.wishesModel({
                user: userObjectId,
                product: []
            })

            await wishes.save()
        }

        return wishes
    }

    // add to wishes
    async addToWishes(userId: string, dto: wishesDto) {
        const wishes = await this.getOrCreateWishes(userId)

        await this.wishesModel.updateOne(
            { _id: wishes._id },
            { $addToSet: { products: new Types.ObjectId(dto.productId) } }
        );

        await this.wishesModel.findById(wishes._id)
        return { message: "Product added to wish list" }
    }

    // remove from wishes
    async removeFromWishes(userId: string, dto: wishesDto) {

        const userObjectId = new Types.ObjectId(userId);

        // 1) Wishes documentni topish
        const wishes = await this.wishesModel.findOne({ user: userObjectId });
        if (!wishes) return { message: "Wish list not found" };

        // 2) Productni o'chirish
        await this.wishesModel.updateOne(
            { _id: wishes._id },
            { $pull: { products: new Types.ObjectId(dto.productId) } }
        );

        return { message: "Product removed from wish list" };
    }

}
