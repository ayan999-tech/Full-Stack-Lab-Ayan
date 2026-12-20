export const MAX_PRODUCT_STOCK = 1_000_000;

export class Product {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  imageUrl: string;
  isFeatured: boolean;
  createdAt: Date;
}
