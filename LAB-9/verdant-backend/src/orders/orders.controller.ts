import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { OrdersService, type OrderStatus } from './orders.service.js';
import { CurrentUser, Roles } from '../common/auth.decorators.js';
import type { AuthenticatedUser } from '../common/auth.types.js';
import { PositiveIntPipe } from '../common/positive-int.pipe.js';
import { OrderStatusDto } from '../common/request-validation.pipe.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@Controller('orders')
@ApiTags('Orders')
@ApiBearerAuth()
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}
  @Post() create(@CurrentUser() user: AuthenticatedUser) {
    return this.orders.create(user.id);
  }
  @Get('my-orders') mine(@CurrentUser() user: AuthenticatedUser) {
    return this.orders.findMine(user.id);
  }
  @Roles('admin') @Get() all() {
    return this.orders.findAll();
  }
  @Get(':id') one(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', PositiveIntPipe) id: number,
  ) {
    return this.orders.findOne(id, user.id, user.role === 'admin');
  }
  @Patch(':id/cancel') cancel(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', PositiveIntPipe) id: number,
  ) {
    return this.orders.cancel(id, user.id, user.role === 'admin');
  }
  @Roles('admin') @Patch(':id/status') updateStatus(
    @Param('id', PositiveIntPipe) id: number,
    @Body() body: OrderStatusDto,
  ) {
    return this.orders.updateStatus(id, body.status as OrderStatus);
  }
}
