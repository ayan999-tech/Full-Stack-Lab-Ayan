import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
} from '@nestjs/common';
import { ProductsService } from './products.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { Public, Roles } from '../common/auth.decorators.js';
import { PositiveIntPipe } from '../common/positive-int.pipe.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@Controller('products')
@ApiTags('Products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Public()
  @Get()
  findAll() {
    return this.productsService.findAll();
  }

  @Public()
  @Get('featured')
  findFeatured() {
    return this.productsService.findFeatured();
  }

  @Public()
  @Get('category/:category')
  findByCategory(@Param('category') category: string) {
    return this.productsService.findByCategory(category);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', PositiveIntPipe) id: number) {
    return this.productsService.findOne(id);
  }

  @Roles('admin')
  @Post()
  @ApiBearerAuth()
  create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }

  @Roles('admin')
  @Put(':id')
  @ApiBearerAuth()
  update(
    @Param('id', PositiveIntPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    return this.productsService.update(id, updateProductDto);
  }

  @Roles('admin')
  @Delete(':id')
  @ApiBearerAuth()
  remove(@Param('id', PositiveIntPipe) id: number) {
    return this.productsService.remove(id);
  }
}
