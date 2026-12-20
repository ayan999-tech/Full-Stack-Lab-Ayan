export declare class UserEntity {
    id: number;
    name: string;
    email: string;
    passwordHash: string;
    role: 'customer' | 'admin';
    active: boolean;
    credentialVersion: number;
    createdAt: Date;
    updatedAt: Date;
    sessions: AuthSessionEntity[];
    cart: unknown;
    orders: OrderEntity[];
}
export declare class AuthSessionEntity {
    id: string;
    userId: number;
    tokenHash: string;
    createdAt: Date;
    expiresAt: Date;
    revokedAt: Date | null;
    user: UserEntity;
}
export declare class CategoryEntity {
    id: number;
    name: string;
    createdAt: Date;
    updatedAt: Date;
    products: ProductEntity[];
}
export declare class ProductEntity {
    id: number;
    categoryId: number;
    name: string;
    price: string;
    stock: number;
    description: string;
    imageUrl: string;
    isFeatured: boolean;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    category: CategoryEntity;
    cartItems: CartItemEntity[];
    orderItems: OrderItemEntity[];
}
export declare class CartEntity {
    id: number;
    userId: number;
    createdAt: Date;
    updatedAt: Date;
    user: UserEntity;
    items: CartItemEntity[];
}
export declare class CartItemEntity {
    id: number;
    cartId: number;
    productId: number;
    quantity: number;
    createdAt: Date;
    updatedAt: Date;
    cart: CartEntity;
    product: ProductEntity;
}
export declare class OrderEntity {
    id: number;
    userId: number;
    total: string;
    status: string;
    createdAt: Date;
    updatedAt: Date;
    cancelledAt: Date | null;
    user: UserEntity;
    items: OrderItemEntity[];
}
export declare class OrderItemEntity {
    id: number;
    orderId: number;
    productId: number;
    productName: string;
    unitPrice: string;
    quantity: number;
    lineTotal: string;
    order: OrderEntity;
    product: ProductEntity;
}
