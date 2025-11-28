import { Body, Controller, Delete, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { WishesService } from './wishes.service';
import { wishesDto } from './dto/wishes.dto';
import { JwtGuard } from 'src/guards/jwt.guard';

@Controller('wishes')
export class WishesController {
  constructor(private readonly wishesService: WishesService) { }

  // get wishes
  @Get("get")
  @UseGuards(JwtGuard)
  getWishes(
    @Req() req: any,
  ) {
    const userId = req.user.userId
    return this.wishesService.getWishes(userId)
  }

  // toggle like and dislike
  @Post("toggle")
  @UseGuards(JwtGuard)
  async addToWishes(
    @Req() req: any,
    @Body() dto: wishesDto
  ) {
    const userId = req.user.userId
    const wishes = await this.wishesService.getOrCreateWishes(userId)
    const exists = wishes.products.some(
      (p) => p.toString() === dto.productId
    )

    if (exists) {
      return this.wishesService.removeFromWishes(userId, dto)
    } else {
      return this.wishesService.addToWishes(userId, dto)
    }

  }

  // check liked
  @Get("check/:productId")
  @UseGuards(JwtGuard)
  async check(@Req() req: any, @Param("productId") productId: string) {
    const userId = req.user.userId

    const wishes = await this.wishesService.getOrCreateWishes(userId)
    const liked = wishes.products.some(
      (p) => p.toString() === productId
    )

    return { liked };
  }
}
