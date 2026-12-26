import { Module } from '@nestjs/common';
import { CartController } from './cart.controller.js';
import { CartService } from './cart.service.js';
import { ProductsModule } from '../products/products.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  CartEntity,
  CartItemEntity,
  ProductEntity,
} from '../database/entities.js';

@Module({
  imports: [
    ProductsModule,
    TypeOrmModule.forFeature([CartEntity, CartItemEntity, ProductEntity]),
  ],
  controllers: [CartController],
  providers: [CartService],
  exports: [CartService],
})
export class CartModule {}
