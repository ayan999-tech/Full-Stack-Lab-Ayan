const categories = [
    { id: 1, name: 'Audio' },
    { id: 2, name: 'Travel' },
    { id: 3, name: 'Home' },
    { id: 4, name: 'Workspace' },
    { id: 5, name: 'Apparel' },
    { id: 6, name: 'Wellness' },
];
const products = [
    {
        id: 1,
        category_id: 1,
        name: 'Studio Loop Headphones',
        price: '89.00',
        stock: 50,
        description: 'Calm, immersive sound in a soft-touch finish.',
        image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e',
        is_featured: true,
    },
    {
        id: 2,
        category_id: 2,
        name: 'Olive Daypack',
        price: '74.00',
        stock: 30,
        description: 'A durable everyday carry with room to breathe.',
        image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62',
        is_featured: false,
    },
    {
        id: 3,
        category_id: 3,
        name: 'Morning Mug',
        price: '28.00',
        stock: 100,
        description: 'Hand-finished stoneware for slower first sips.',
        image_url: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d',
        is_featured: true,
    },
    {
        id: 4,
        category_id: 4,
        name: 'Arc Desk Lamp',
        price: '54.00',
        stock: 40,
        description: 'Soft directional light for focused work.',
        image_url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c',
        is_featured: false,
    },
    {
        id: 5,
        category_id: 5,
        name: 'Daily Overshirt',
        price: '62.00',
        stock: 60,
        description: 'Easy layers in breathable brushed cotton.',
        image_url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab',
        is_featured: false,
    },
    {
        id: 6,
        category_id: 6,
        name: 'Clear Flow Bottle',
        price: '27.00',
        stock: 80,
        description: 'Clean hydration with a satisfying glass weight.',
        image_url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8',
        is_featured: false,
    },
    {
        id: 7,
        category_id: 4,
        name: 'Field Notes No. 04',
        price: '19.00',
        stock: 120,
        description: 'Paper that invites the next good idea to land.',
        image_url: 'https://images.unsplash.com/photo-1544816155-12df9643f363',
        is_featured: true,
    },
    {
        id: 8,
        category_id: 2,
        name: 'Pack Smart Organizer',
        price: '39.00',
        stock: 55,
        description: 'Small compartments for a calmer departure.',
        image_url: 'https://images.unsplash.com/photo-1553531384-cc64ac80f931',
        is_featured: false,
    },
];
export async function seedCatalog(source) {
    await source.transaction(async (manager) => {
        const marker = await manager.query("SELECT seed_key FROM application_seed_state WHERE seed_key = 'verdant_catalog_v1'");
        if (marker.length)
            return;
        for (const category of categories) {
            await manager.query('INSERT INTO categories(id,name) VALUES($1,$2) ON CONFLICT DO NOTHING', [category.id, category.name]);
        }
        for (const product of products) {
            await manager.query(`INSERT INTO products(id,category_id,name,price,stock,description,image_url,is_featured)
         VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT DO NOTHING`, [
                product.id,
                product.category_id,
                product.name,
                product.price,
                product.stock,
                product.description,
                product.image_url,
                product.is_featured,
            ]);
        }
        await manager.query("SELECT setval(pg_get_serial_sequence('categories','id'), GREATEST(COALESCE((SELECT max(id) FROM categories),1),1), true)");
        await manager.query("SELECT setval(pg_get_serial_sequence('products','id'), GREATEST(COALESCE((SELECT max(id) FROM products),1),1), true)");
        await manager.query("INSERT INTO application_seed_state(seed_key) VALUES('verdant_catalog_v1') ON CONFLICT DO NOTHING");
    });
}
//# sourceMappingURL=seed.js.map