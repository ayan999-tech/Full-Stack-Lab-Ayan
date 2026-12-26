import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CartService } from './cart.service.js';
import { CurrentUser } from '../common/auth.decorators.js';
import type { AuthenticatedUser } from '../common/auth.types.js';
import { CartItemDto, QuantityDto } from '../common/request-validation.pipe.js';
import { PositiveIntPipe } from '../common/positive-int.pipe.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@Controller('cart')
@ApiTags('Cart')
@ApiBearerAuth()
export class CartController {
  constructor(private readonly cart: CartService) {}
  @Get() get(@CurrentUser() user: AuthenticatedUser) {
    return this.cart.get(user.id);
  }
  @Post('items') add(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: CartItemDto,
  ) {
    return this.cart.add(user.id, body.productId, body.quantity);
  }
  @Patch('items/:productId') update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('productId', PositiveIntPipe) id: number,
    @Body() body: QuantityDto,
  ) {
    return this.cart.update(user.id, id, body.quantity);
  }
  @Delete('items/:productId') remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('productId', PositiveIntPipe) id: number,
  ) {
    return this.cart.remove(user.id, id);
  }
  @Delete() async clear(@CurrentUser() user: AuthenticatedUser) {
    await this.cart.clear(user.id);
    return { message: 'Cart cleared' };
  }
}
