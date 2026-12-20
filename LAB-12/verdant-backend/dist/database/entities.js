var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Check, Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryColumn, PrimaryGeneratedColumn, UpdateDateColumn, } from 'typeorm';
let UserEntity = class UserEntity {
    id;
    name;
    email;
    passwordHash;
    role;
    active;
    credentialVersion;
    createdAt;
    updatedAt;
    sessions;
    cart;
    orders;
};
__decorate([
    PrimaryGeneratedColumn('identity'),
    __metadata("design:type", Number)
], UserEntity.prototype, "id", void 0);
__decorate([
    Column({ type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], UserEntity.prototype, "name", void 0);
__decorate([
    Column({ type: 'text' }),
    __metadata("design:type", String)
], UserEntity.prototype, "email", void 0);
__decorate([
    Column({ name: 'password_hash', type: 'text', select: false }),
    __metadata("design:type", String)
], UserEntity.prototype, "passwordHash", void 0);
__decorate([
    Column({ type: 'varchar', length: 20, default: 'customer' }),
    __metadata("design:type", String)
], UserEntity.prototype, "role", void 0);
__decorate([
    Column({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], UserEntity.prototype, "active", void 0);
__decorate([
    Column({ name: 'credential_version', type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], UserEntity.prototype, "credentialVersion", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], UserEntity.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], UserEntity.prototype, "updatedAt", void 0);
__decorate([
    OneToMany(() => AuthSessionEntity, (session) => session.user),
    __metadata("design:type", Array)
], UserEntity.prototype, "sessions", void 0);
__decorate([
    OneToOne(() => CartEntity, (cart) => cart.user),
    __metadata("design:type", Object)
], UserEntity.prototype, "cart", void 0);
__decorate([
    OneToMany(() => OrderEntity, (order) => order.user),
    __metadata("design:type", Array)
], UserEntity.prototype, "orders", void 0);
UserEntity = __decorate([
    Entity('users'),
    Index('uq_users_email_normalized', { synchronize: false }),
    Check('users_name_nonempty', `length(trim(name)) > 0`),
    Check('users_role_valid', `role IN ('customer', 'admin')`)
], UserEntity);
export { UserEntity };
let AuthSessionEntity = class AuthSessionEntity {
    id;
    userId;
    tokenHash;
    createdAt;
    expiresAt;
    revokedAt;
    user;
};
__decorate([
    PrimaryColumn({ type: 'uuid' }),
    __metadata("design:type", String)
], AuthSessionEntity.prototype, "id", void 0);
__decorate([
    Column({ name: 'user_id', type: 'integer' }),
    __metadata("design:type", Number)
], AuthSessionEntity.prototype, "userId", void 0);
__decorate([
    Column({ name: 'token_hash', type: 'varchar', length: 64, select: false }),
    __metadata("design:type", String)
], AuthSessionEntity.prototype, "tokenHash", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], AuthSessionEntity.prototype, "createdAt", void 0);
__decorate([
    Column({ name: 'expires_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], AuthSessionEntity.prototype, "expiresAt", void 0);
__decorate([
    Column({ name: 'revoked_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], AuthSessionEntity.prototype, "revokedAt", void 0);
__decorate([
    ManyToOne(() => UserEntity, (user) => user.sessions, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'user_id' }),
    __metadata("design:type", UserEntity)
], AuthSessionEntity.prototype, "user", void 0);
AuthSessionEntity = __decorate([
    Entity('auth_sessions'),
    Index('uq_auth_sessions_token_hash', { synchronize: false }),
    Index('ix_auth_sessions_user_id', ['userId']),
    Index('ix_auth_sessions_expires_at', ['expiresAt'])
], AuthSessionEntity);
export { AuthSessionEntity };
let CategoryEntity = class CategoryEntity {
    id;
    name;
    createdAt;
    updatedAt;
    products;
};
__decorate([
    PrimaryGeneratedColumn('identity'),
    __metadata("design:type", Number)
], CategoryEntity.prototype, "id", void 0);
__decorate([
    Column({ type: 'varchar', length: 60 }),
    __metadata("design:type", String)
], CategoryEntity.prototype, "name", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CategoryEntity.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CategoryEntity.prototype, "updatedAt", void 0);
__decorate([
    OneToMany(() => ProductEntity, (product) => product.category),
    __metadata("design:type", Array)
], CategoryEntity.prototype, "products", void 0);
CategoryEntity = __decorate([
    Entity('categories'),
    Index('uq_categories_name_normalized', { synchronize: false }),
    Check('categories_name_nonempty', `length(trim(name)) > 0`)
], CategoryEntity);
export { CategoryEntity };
let ProductEntity = class ProductEntity {
    id;
    categoryId;
    name;
    price;
    stock;
    description;
    imageUrl;
    isFeatured;
    createdAt;
    updatedAt;
    deletedAt;
    category;
    cartItems;
    orderItems;
};
__decorate([
    PrimaryGeneratedColumn('identity'),
    __metadata("design:type", Number)
], ProductEntity.prototype, "id", void 0);
__decorate([
    Column({ name: 'category_id', type: 'integer' }),
    __metadata("design:type", Number)
], ProductEntity.prototype, "categoryId", void 0);
__decorate([
    Column({ type: 'varchar', length: 120 }),
    __metadata("design:type", String)
], ProductEntity.prototype, "name", void 0);
__decorate([
    Column({ type: 'numeric', precision: 12, scale: 2 }),
    __metadata("design:type", String)
], ProductEntity.prototype, "price", void 0);
__decorate([
    Column({ type: 'integer' }),
    __metadata("design:type", Number)
], ProductEntity.prototype, "stock", void 0);
__decorate([
    Column({ type: 'varchar', length: 2000 }),
    __metadata("design:type", String)
], ProductEntity.prototype, "description", void 0);
__decorate([
    Column({ name: 'image_url', type: 'text' }),
    __metadata("design:type", String)
], ProductEntity.prototype, "imageUrl", void 0);
__decorate([
    Column({ name: 'is_featured', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], ProductEntity.prototype, "isFeatured", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], ProductEntity.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], ProductEntity.prototype, "updatedAt", void 0);
__decorate([
    Column({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], ProductEntity.prototype, "deletedAt", void 0);
__decorate([
    ManyToOne(() => CategoryEntity, (category) => category.products, {
        onDelete: 'RESTRICT',
    }),
    JoinColumn({ name: 'category_id' }),
    __metadata("design:type", CategoryEntity)
], ProductEntity.prototype, "category", void 0);
__decorate([
    OneToMany(() => CartItemEntity, (item) => item.product),
    __metadata("design:type", Array)
], ProductEntity.prototype, "cartItems", void 0);
__decorate([
    OneToMany(() => OrderItemEntity, (item) => item.product),
    __metadata("design:type", Array)
], ProductEntity.prototype, "orderItems", void 0);
ProductEntity = __decorate([
    Entity('products'),
    Index('ix_products_category_id', ['categoryId']),
    Index('ix_products_created_at', ['createdAt']),
    Index('ix_products_featured_active', { synchronize: false }),
    Check('products_price_range', 'price >= 0 AND price <= 1000000000'),
    Check('products_stock_range', 'stock >= 0 AND stock <= 1000000'),
    Check('products_name_nonempty', 'length(trim(name)) > 0')
], ProductEntity);
export { ProductEntity };
let CartEntity = class CartEntity {
    id;
    userId;
    createdAt;
    updatedAt;
    user;
    items;
};
__decorate([
    PrimaryGeneratedColumn('identity'),
    __metadata("design:type", Number)
], CartEntity.prototype, "id", void 0);
__decorate([
    Column({ name: 'user_id', type: 'integer' }),
    __metadata("design:type", Number)
], CartEntity.prototype, "userId", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CartEntity.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CartEntity.prototype, "updatedAt", void 0);
__decorate([
    OneToOne(() => UserEntity, (user) => user.cart, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'user_id' }),
    __metadata("design:type", UserEntity)
], CartEntity.prototype, "user", void 0);
__decorate([
    OneToMany(() => CartItemEntity, (item) => item.cart),
    __metadata("design:type", Array)
], CartEntity.prototype, "items", void 0);
CartEntity = __decorate([
    Entity('carts'),
    Index('uq_carts_user_id', ['userId'], { unique: true })
], CartEntity);
export { CartEntity };
let CartItemEntity = class CartItemEntity {
    id;
    cartId;
    productId;
    quantity;
    createdAt;
    updatedAt;
    cart;
    product;
};
__decorate([
    PrimaryGeneratedColumn('identity'),
    __metadata("design:type", Number)
], CartItemEntity.prototype, "id", void 0);
__decorate([
    Column({ name: 'cart_id', type: 'integer' }),
    __metadata("design:type", Number)
], CartItemEntity.prototype, "cartId", void 0);
__decorate([
    Column({ name: 'product_id', type: 'integer' }),
    __metadata("design:type", Number)
], CartItemEntity.prototype, "productId", void 0);
__decorate([
    Column({ type: 'integer' }),
    __metadata("design:type", Number)
], CartItemEntity.prototype, "quantity", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CartItemEntity.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CartItemEntity.prototype, "updatedAt", void 0);
__decorate([
    ManyToOne(() => CartEntity, (cart) => cart.items, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'cart_id' }),
    __metadata("design:type", CartEntity)
], CartItemEntity.prototype, "cart", void 0);
__decorate([
    ManyToOne(() => ProductEntity, (product) => product.cartItems, {
        onDelete: 'RESTRICT',
    }),
    JoinColumn({ name: 'product_id' }),
    __metadata("design:type", ProductEntity)
], CartItemEntity.prototype, "product", void 0);
CartItemEntity = __decorate([
    Entity('cart_items'),
    Index('uq_cart_items_cart_product', ['cartId', 'productId'], { unique: true }),
    Index('ix_cart_items_product_id', ['productId']),
    Check('cart_items_quantity_range', 'quantity BETWEEN 1 AND 100')
], CartItemEntity);
export { CartItemEntity };
let OrderEntity = class OrderEntity {
    id;
    userId;
    total;
    status;
    createdAt;
    updatedAt;
    cancelledAt;
    user;
    items;
};
__decorate([
    PrimaryGeneratedColumn('identity'),
    __metadata("design:type", Number)
], OrderEntity.prototype, "id", void 0);
__decorate([
    Column({ name: 'user_id', type: 'integer' }),
    __metadata("design:type", Number)
], OrderEntity.prototype, "userId", void 0);
__decorate([
    Column({ type: 'numeric', precision: 16, scale: 2 }),
    __metadata("design:type", String)
], OrderEntity.prototype, "total", void 0);
__decorate([
    Column({ type: 'varchar', length: 20, default: 'pending' }),
    __metadata("design:type", String)
], OrderEntity.prototype, "status", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], OrderEntity.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], OrderEntity.prototype, "updatedAt", void 0);
__decorate([
    Column({ name: 'cancelled_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], OrderEntity.prototype, "cancelledAt", void 0);
__decorate([
    ManyToOne(() => UserEntity, (user) => user.orders, { onDelete: 'RESTRICT' }),
    JoinColumn({ name: 'user_id' }),
    __metadata("design:type", UserEntity)
], OrderEntity.prototype, "user", void 0);
__decorate([
    OneToMany(() => OrderItemEntity, (item) => item.order, { cascade: false }),
    __metadata("design:type", Array)
], OrderEntity.prototype, "items", void 0);
OrderEntity = __decorate([
    Entity('orders'),
    Index('ix_orders_user_created', ['userId', 'createdAt']),
    Index('ix_orders_status_created', ['status', 'createdAt']),
    Check('orders_total_nonnegative', 'total >= 0'),
    Check('orders_status_valid', `status IN ('pending','confirmed','processing','shipped','delivered','cancelled')`)
], OrderEntity);
export { OrderEntity };
let OrderItemEntity = class OrderItemEntity {
    id;
    orderId;
    productId;
    productName;
    unitPrice;
    quantity;
    lineTotal;
    order;
    product;
};
__decorate([
    PrimaryGeneratedColumn('identity'),
    __metadata("design:type", Number)
], OrderItemEntity.prototype, "id", void 0);
__decorate([
    Column({ name: 'order_id', type: 'integer' }),
    __metadata("design:type", Number)
], OrderItemEntity.prototype, "orderId", void 0);
__decorate([
    Column({ name: 'product_id', type: 'integer' }),
    __metadata("design:type", Number)
], OrderItemEntity.prototype, "productId", void 0);
__decorate([
    Column({ name: 'product_name', type: 'varchar', length: 120 }),
    __metadata("design:type", String)
], OrderItemEntity.prototype, "productName", void 0);
__decorate([
    Column({ name: 'unit_price', type: 'numeric', precision: 12, scale: 2 }),
    __metadata("design:type", String)
], OrderItemEntity.prototype, "unitPrice", void 0);
__decorate([
    Column({ type: 'integer' }),
    __metadata("design:type", Number)
], OrderItemEntity.prototype, "quantity", void 0);
__decorate([
    Column({ name: 'line_total', type: 'numeric', precision: 16, scale: 2 }),
    __metadata("design:type", String)
], OrderItemEntity.prototype, "lineTotal", void 0);
__decorate([
    ManyToOne(() => OrderEntity, (order) => order.items, { onDelete: 'CASCADE' }),
    JoinColumn({ name: 'order_id' }),
    __metadata("design:type", OrderEntity)
], OrderItemEntity.prototype, "order", void 0);
__decorate([
    ManyToOne(() => ProductEntity, (product) => product.orderItems, {
        onDelete: 'RESTRICT',
    }),
    JoinColumn({ name: 'product_id' }),
    __metadata("design:type", ProductEntity)
], OrderItemEntity.prototype, "product", void 0);
OrderItemEntity = __decorate([
    Entity('order_items'),
    Index('ix_order_items_order_id', ['orderId']),
    Index('ix_order_items_product_id', ['productId']),
    Check('order_items_price_nonnegative', 'unit_price >= 0'),
    Check('order_items_quantity_positive', 'quantity > 0'),
    Check('order_items_line_total_exact', 'line_total = unit_price * quantity')
], OrderItemEntity);
export { OrderItemEntity };
//# sourceMappingURL=entities.js.map