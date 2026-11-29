import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ minLength: 1, maxLength: 120 })
  name: string;
  @ApiProperty({ minLength: 1, maxLength: 60 })
  category: string;
  @ApiProperty({ minimum: 0, multipleOf: 0.01 })
  price: number;
  @ApiProperty({ minimum: 0, maximum: 1000000 })
  stock: number;
  @ApiProperty({ minLength: 1, maxLength: 2000 })
  description: string;
  @ApiProperty({
    format: 'uri',
    description: 'HTTP or HTTPS URL; the server does not fetch it.',
  })
  imageUrl: string;
  @ApiProperty()
  isFeatured: boolean;
}
