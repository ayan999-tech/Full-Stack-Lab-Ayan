import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProductDto {
  @ApiPropertyOptional({ minLength: 1, maxLength: 120 })
  name?: string;
  @ApiPropertyOptional({ minLength: 1, maxLength: 60 })
  category?: string;
  @ApiPropertyOptional({ minimum: 0, multipleOf: 0.01 })
  price?: number;
  @ApiPropertyOptional({ minimum: 0, maximum: 1000000 })
  stock?: number;
  @ApiPropertyOptional({ minLength: 1, maxLength: 2000 })
  description?: string;
  @ApiPropertyOptional({ format: 'uri' })
  imageUrl?: string;
  @ApiPropertyOptional()
  isFeatured?: boolean;
}
