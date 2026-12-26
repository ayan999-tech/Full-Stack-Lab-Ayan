import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryColumn,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('users')
@Index('uq_users_email_normalized', { synchronize: false })
@Check('users_name_nonempty', `length(trim(name)) > 0`)
@Check('users_role_valid', `role IN ('customer', 'admin')`)
export class UserEntity {
  @PrimaryGeneratedColumn('identity') id: number;
  @Column({ type: 'varchar', length: 100 }) name: string;
  @Column({ type: 'text' }) email: string;
  @Column({ name: 'password_hash', type: 'text', select: false })
  passwordHash: string;
  @Column({ type: 'varchar', length: 20, default: 'customer' }) role:
    'customer' | 'admin';
  @Column({ type: 'boolean', default: true }) active: boolean;
  @Column({ name: 'credential_version', type: 'integer', default: 0 })
  credentialVersion: number;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
  @OneToMany(() => AuthSessionEntity, (session) => session.user)
  sessions: AuthSessionEntity[];
  @OneToOne(() => CartEntity, (cart) => cart.user) cart: unknown;
  @OneToMany(() => OrderEntity, (order) => order.user) orders: OrderEntity[];
}

@Entity('auth_sessions')
@Index('uq_auth_sessions_token_hash', { synchronize: false })
@Index('ix_auth_sessions_user_id', ['userId'])
@Index('ix_auth_sessions_expires_at', ['expiresAt'])
export class AuthSessionEntity {
  @PrimaryColumn({ type: 'uuid' }) id: string;
  @Column({ name: 'user_id', type: 'integer' }) userId: number;
  @Column({ name: 'token_hash', type: 'varchar', length: 64, select: false })
  tokenHash: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
  @Column({ name: 'expires_at', type: 'timestamptz' }) expiresAt: Date;
  @Column({ name: 'revoked_at', type: 'timestamptz', nullable: true })
  revokedAt: Date | null;
  @ManyToOne(() => UserEntity, (user) => user.sessions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;
}

@Entity('categories')
@Index('uq_categories_name_normalized', { synchronize: false })
@Check('categories_name_nonempty', `length(trim(name)) > 0`)
export class CategoryEntity {
  @PrimaryGeneratedColumn('identity') id: number;
  @Column({ type: 'varchar', length: 60 }) name: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
  @OneToMany(() => ProductEntity, (product) => product.category)
  products: ProductEntity[];
}

@Entity('products')
@Index('ix_products_category_id', ['categoryId'])
@Index('ix_products_created_at', ['createdAt'])
@Index('ix_products_featured_active', { synchronize: false })
@Check('products_price_range', 'price >= 0 AND price <= 1000000000')
@Check('products_stock_range', 'stock >= 0 AND stock <= 1000000')
@Check('products_name_nonempty', 'length(trim(name)) > 0')
export class ProductEntity {
  @PrimaryGeneratedColumn('identity') id: number;
  @Column({ name: 'category_id', type: 'integer' }) categoryId: number;
  @Column({ type: 'varchar', length: 120 }) name: string;
  @Column({ type: 'numeric', precision: 12, scale: 2 }) price: string;
  @Column({ type: 'integer' }) stock: number;
  @Column({ type: 'varchar', length: 2000 }) description: string;
  @Column({ name: 'image_url', type: 'text' }) imageUrl: string;
  @Column({ name: 'is_featured', type: 'boolean', default: false })
  isFeatured: boolean;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
  @Column({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt: Date | null;
  @ManyToOne(() => CategoryEntity, (category) => category.products, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'category_id' })
  category: CategoryEntity;
  @OneToMany(() => CartItemEntity, (item) => item.product)
  cartItems: CartItemEntity[];
  @OneToMany(() => OrderItemEntity, (item) => item.product)
  orderItems: OrderItemEntity[];
}

@Entity('carts')
@Index('uq_carts_user_id', ['userId'], { unique: true })
export class CartEntity {
  @PrimaryGeneratedColumn('identity') id: number;
  @Column({ name: 'user_id', type: 'integer' }) userId: number;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
  @OneToOne(() => UserEntity, (user) => user.cart, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;
  @OneToMany(() => CartItemEntity, (item) => item.cart) items: CartItemEntity[];
}

@Entity('cart_items')
@Index('uq_cart_items_cart_product', ['cartId', 'productId'], { unique: true })
@Index('ix_cart_items_product_id', ['productId'])
@Check('cart_items_quantity_range', 'quantity BETWEEN 1 AND 100')
export class CartItemEntity {
  @PrimaryGeneratedColumn('identity') id: number;
  @Column({ name: 'cart_id', type: 'integer' }) cartId: number;
  @Column({ name: 'product_id', type: 'integer' }) productId: number;
  @Column({ type: 'integer' }) quantity: number;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
  @ManyToOne(() => CartEntity, (cart) => cart.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'cart_id' })
  cart: CartEntity;
  @ManyToOne(() => ProductEntity, (product) => product.cartItems, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'product_id' })
  product: ProductEntity;
}

@Entity('orders')
@Index('ix_orders_user_created', ['userId', 'createdAt'])
@Index('ix_orders_status_created', ['status', 'createdAt'])
@Check('orders_total_nonnegative', 'total >= 0')
@Check(
  'orders_status_valid',
  `status IN ('pending','confirmed','processing','shipped','delivered','cancelled')`,
)
export class OrderEntity {
  @PrimaryGeneratedColumn('identity') id: number;
  @Column({ name: 'user_id', type: 'integer' }) userId: number;
  @Column({ type: 'numeric', precision: 16, scale: 2 }) total: string;
  @Column({ type: 'varchar', length: 20, default: 'pending' }) status: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
  @Column({ name: 'cancelled_at', type: 'timestamptz', nullable: true })
  cancelledAt: Date | null;
  @ManyToOne(() => UserEntity, (user) => user.orders, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;
  @OneToMany(() => OrderItemEntity, (item) => item.order, { cascade: false })
  items: OrderItemEntity[];
}

@Entity('order_items')
@Index('ix_order_items_order_id', ['orderId'])
@Index('ix_order_items_product_id', ['productId'])
@Check('order_items_price_nonnegative', 'unit_price >= 0')
@Check('order_items_quantity_positive', 'quantity > 0')
@Check('order_items_line_total_exact', 'line_total = unit_price * quantity')
export class OrderItemEntity {
  @PrimaryGeneratedColumn('identity') id: number;
  @Column({ name: 'order_id', type: 'integer' }) orderId: number;
  @Column({ name: 'product_id', type: 'integer' }) productId: number;
  @Column({ name: 'product_name', type: 'varchar', length: 120 })
  productName: string;
  @Column({ name: 'unit_price', type: 'numeric', precision: 12, scale: 2 })
  unitPrice: string;
  @Column({ type: 'integer' }) quantity: number;
  @Column({ name: 'line_total', type: 'numeric', precision: 16, scale: 2 })
  lineTotal: string;
  @ManyToOne(() => OrderEntity, (order) => order.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order: OrderEntity;
  @ManyToOne(() => ProductEntity, (product) => product.orderItems, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'product_id' })
  product: ProductEntity;
}
