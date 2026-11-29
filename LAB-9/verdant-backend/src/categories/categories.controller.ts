import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CategoriesService } from './categories.service.js';
import { Public, Roles } from '../common/auth.decorators.js';
import { PositiveIntPipe } from '../common/positive-int.pipe.js';
import { CategoryDto } from '../common/request-validation.pipe.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@Controller('categories')
@ApiTags('Categories')
export class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}
  @Public() @Get() findAll() {
    return this.categories.findAll();
  }
  @Public() @Get(':id') findOne(@Param('id', PositiveIntPipe) id: number) {
    return this.categories.findOne(id);
  }
  @Roles('admin') @ApiBearerAuth() @Post() create(@Body() body: CategoryDto) {
    return this.categories.create(body.name);
  }
  @Roles('admin') @ApiBearerAuth() @Patch(':id') update(
    @Param('id', PositiveIntPipe) id: number,
    @Body() body: CategoryDto,
  ) {
    return this.categories.update(id, body.name);
  }
  @Roles('admin') @ApiBearerAuth() @Delete(':id') remove(
    @Param('id', PositiveIntPipe) id: number,
  ) {
    return this.categories.remove(id);
  }
}
