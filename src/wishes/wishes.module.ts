import { Module } from '@nestjs/common';
import { WishesService } from './wishes.service';
import { WishesController } from './wishes.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Wishes, WishesSchema } from './schemas/wishes.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Wishes.name, schema: WishesSchema }])
  ],
  controllers: [WishesController],
  providers: [WishesService],
})
export class WishesModule { }
