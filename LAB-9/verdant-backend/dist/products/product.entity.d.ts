export declare const MAX_PRODUCT_STOCK = 1000000;
export declare class Product {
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
