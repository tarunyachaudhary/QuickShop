import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

// Database connection
import connectDB from '../src/config/db.js';

// Models
import User from '../src/modules/users/user.model.js';
import Product from '../src/modules/products/product.model.js';
import Order from '../src/modules/orders/order.model.js';

// Stable IDs make repeated seeding predictable.
const productIds = {
    phone: new mongoose.Types.ObjectId('650000000000000000000001'),
    laptop: new mongoose.Types.ObjectId('650000000000000000000002'),
    earbuds: new mongoose.Types.ObjectId('650000000000000000000003'),
    keyboard: new mongoose.Types.ObjectId('650000000000000000000004'),
    mouse: new mongoose.Types.ObjectId('650000000000000000000005')
};

const orderIds = [
    '660000000000000000000001',
    '660000000000000000000002',
    '660000000000000000000003',
    '660000000000000000000004',
    '660000000000000000000005',
    '660000000000000000000006'
].map(id => new mongoose.Types.ObjectId(id));

// Create or update development users
const seedUsers = async () => {
    const users = [
        {
            name: 'QuickShop Admin',
            email: 'admin@quickshop.dev',
            password: 'Admin@12345',
            role: 'admin'
        },
        {
            name: 'Customer One',
            email: 'customer1@quickshop.dev',
            password: 'Customer@12345',
            role: 'customer'
        },
        {
            name: 'Customer Two',
            email: 'customer2@quickshop.dev',
            password: 'Customer@12345',
            role: 'customer'
        }
    ];

    const createdUsers = [];

    for (const userData of users) {
        const hashedPassword = await bcrypt.hash(userData.password, 12);

        const user = await User.findOneAndUpdate(
            { email: userData.email },
            {
                $set: {
                    name: userData.name,
                    role: userData.role
                },
                $setOnInsert: {
                    password: hashedPassword
                }
            },
            {
                upsert: true,
                new: true,
                runValidators: true
            }
        );

        createdUsers.push(user);
    }

    console.log('Development users seeded!');
    return createdUsers;
};

// Create or update development products
const seedProducts = async () => {
    const products = [
        {
            _id: productIds.phone,
            name: 'Smartphone',
            price: 25000,
            category: 'Electronics',
            description: 'A modern smartphone.',
            stock: 100
        },
        {
            _id: productIds.laptop,
            name: 'Laptop',
            price: 65000,
            category: 'Electronics',
            description: 'A laptop for everyday work.',
            stock: 50
        },
        {
            _id: productIds.earbuds,
            name: 'Wireless Earbuds',
            price: 2500,
            category: 'Accessories',
            description: 'Wireless audio earbuds.',
            stock: 150
        },
        {
            _id: productIds.keyboard,
            name: 'Mechanical Keyboard',
            price: 4500,
            category: 'Accessories',
            description: 'Mechanical keyboard.',
            stock: 75
        },
        {
            _id: productIds.mouse,
            name: 'Wireless Mouse',
            price: 1200,
            category: 'Accessories',
            description: 'Wireless computer mouse.',
            stock: 120
        }
    ];

    for (const product of products) {
        const { _id, stock, ...productData } = product;

        await Product.findOneAndUpdate(
            { _id },
            {
                $set: productData,
                $setOnInsert: { stock }
            },
            {
                upsert: true,
                new: true,
                runValidators: true
            }
        );
    }

    console.log('Development products seeded!');
};

// Create sample orders
const seedOrders = async (users) => {
    const [admin, customer1, customer2] = users;

    // Each order has a stable ID, so rerunning the script
    // updates the same sample order instead of duplicating it.
    const orders = [
        {
            _id: orderIds[0],
            user: customer1._id,
            products: [
                {
                    product: productIds.phone,
                    quantity: 1,
                    unitPrice: 25000
                }
            ],
            totalAmount: 25000,
            status: 'pending'
        },
        {
            _id: orderIds[1],
            user: customer1._id,
            products: [
                {
                    product: productIds.earbuds,
                    quantity: 2,
                    unitPrice: 2500
                }
            ],
            totalAmount: 5000,
            status: 'confirmed'
        },
        {
            _id: orderIds[2],
            user: customer2._id,
            products: [
                {
                    product: productIds.laptop,
                    quantity: 1,
                    unitPrice: 65000
                }
            ],
            totalAmount: 65000,
            status: 'shipped'
        },
        {
            _id: orderIds[3],
            user: customer2._id,
            products: [
                {
                    product: productIds.mouse,
                    quantity: 2,
                    unitPrice: 1200
                }
            ],
            totalAmount: 2400,
            status: 'delivered'
        },
        {
            _id: orderIds[4],
            user: customer1._id,
            products: [
                {
                    product: productIds.keyboard,
                    quantity: 1,
                    unitPrice: 4500
                }
            ],
            totalAmount: 4500,
            status: 'cancelled'
        },
        {
            _id: orderIds[5],
            user: customer2._id,
            products: [
                {
                    product: productIds.phone,
                    quantity: 1,
                    unitPrice: 25000
                },
                {
                    product: productIds.earbuds,
                    quantity: 1,
                    unitPrice: 2500
                }
            ],
            totalAmount: 27500,
            status: 'pending'
        }
    ];

    for (const order of orders) {
        const { _id, ...orderData } = order;

        await Order.findOneAndUpdate(
            { _id },
            { $set: orderData },
            {
                upsert: true,
                new: true,
                runValidators: true
            }
        );
    }

    console.log('Development orders seeded!');
};

// Main seed function
const seedDatabase = async () => {
    try {
        await connectDB();

        const users = await seedUsers();

        await seedProducts();

        await seedOrders(users);

        console.log('Database seeding completed successfully!');
    } catch (error) {
        console.error('Database seeding failed:', error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

seedDatabase();
