import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateQuantityDto } from './dto/update-quantity.dto';
import { JwtGuard } from 'src/guards/jwt.guard';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) { }

  // get Cart
  @Get("get")
  @UseGuards(JwtGuard)
  getCart(@Req() req: any) {
    const userId = req.user.userId
    return this.cartService.getCart(userId)
  }

  // add Cart
  @Post("add")
  @UseGuards(JwtGuard)
  addCart(
    @Req() req: any,
    @Body() dto: AddToCartDto
  ) {
    const userId = req.user.userId
    return this.cartService.addCart(userId, dto)
  }

  // update Cart
  @Patch("update")
  @UseGuards(JwtGuard)
  updateCart(@Req() req: any, @Body() dto: UpdateQuantityDto) {
    const userId = req.user.userId
    return this.cartService.updateQuantity(userId, dto)
  }
  // delete Cart
  @Delete("/:productId")
  @UseGuards(JwtGuard)
  removeProduct(
    @Req() req: any,
    @Param("productId") productId: string,
  ) {
    const userId = req.user.userId
    return this.cartService.removeProduct(userId, productId)
  }
}
