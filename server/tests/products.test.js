
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

import app from '../src/app.js';
import Product from '../src/modules/products/product.model.js';

let mongoServer;

beforeAll(async () => {
    // Start isolated MongoDB
    mongoServer = await MongoMemoryServer.create();

    // Connect Mongoose to the temporary database
    await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
    // Disconnect database
    await mongoose.disconnect();

    // Stop temporary MongoDB
    await mongoServer.stop();
});

describe('Products API', () => {
    beforeEach(async () => {
        await Product.deleteMany({});
    });
    // get all products API
    test('GET /api/v1/products should return an empty product list', async () => {
        const response = await request(app)
            .get('/api/v1/products')
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.data).toEqual([]);
    });

    // create new product API
    test('POST /api/v1/products should create a product', async () => {
        const productData = {
            name: 'MacBook Air M5',
            price: 120000,
            stock: 10,
            category: 'Electronics',
            description: 'Apple laptop'
        };

        const response = await request(app)
            .post('/api/v1/products')
            .send(productData)
            .expect(201);

        expect(response.body.success).toBe(true);
        expect(response.body.data.name).toBe(productData.name);
        expect(response.body.data.price).toBe(productData.price);
        expect(response.body.data.stock).toBe(productData.stock);
    });

    // get product by ID

    test('GET /api/v1/products/:id should return a product', async () => {
        // Create a product first
        const created = await request(app)
            .post('/api/v1/products')
            .send({
                name: 'Test Laptop',
                price: 75000,
                stock: 5,
                category: 'Electronics'
            })
            .expect(201);

        const productId = created.body.data._id;

        // Fetch the product using its ID
        const response = await request(app)
            .get(`/api/v1/products/${productId}`)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.data._id).toBe(productId);
        expect(response.body.data.name).toBe('Test Laptop');
    });

    // update product by ID
    test('PATCH /api/v1/products/:id should update a product', async () => {
        // Create a product first
        const created = await request(app)
            .post('/api/v1/products')
            .send({
                name: 'Test Laptop',
                price: 75000,
                stock: 5,
                category: 'Electronics'
            })
            .expect(201);

        const productId = created.body.data._id;

        // Update only the price
        const response = await request(app)
            .patch(`/api/v1/products/${productId}`)
            .send({
                price: 80000
            })
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.data.price).toBe(80000);

        // Verify other fields were preserved
        expect(response.body.data.name).toBe('Test Laptop');
        expect(response.body.data.stock).toBe(5);
    });

    // delete product by ID
    test('DELETE /api/v1/products/:id should delete a product', async () => {
        // Create a product
        const created = await request(app)
            .post('/api/v1/products')
            .send({
                name: 'Test Mouse',
                price: 800,
                stock: 10,
                category: 'Accessories'
            })
            .expect(201);

        const productId = created.body.data._id;

        // Delete the product
        const response = await request(app)
            .delete(`/api/v1/products/${productId}`)
            .expect(200);

        expect(response.body.success).toBe(true);

        // Verify that the product no longer exists
        await request(app)
            .get(`/api/v1/products/${productId}`)
            .expect(404);
    });
    test('POST /api/v1/products should reject invalid product data', async () => {
        const response = await request(app)
            .post('/api/v1/products')
            .send({
                name: '',
                price: -100,
                stock: -5,
                category: ''
            })
            .expect(400);

        expect(response.body.success).toBe(false);
    });
    test('GET /api/v1/products/:id should reject an invalid ID', async () => {
        const response = await request(app)
            .get('/api/v1/products/invalid-id')
            .expect(400);

        expect(response.body.success).toBe(false);
    });
    test('GET /api/v1/products/:id should return 404 for a nonexistent product', async () => {
        const validButMissingId = '507f1f77bcf86cd799439011';

        const response = await request(app)
            .get(`/api/v1/products/${validButMissingId}`)
            .expect(404);

        expect(response.body.success).toBe(false);
    });

    test('GET /api/v1/products should filter products by category', async () => {
        await request(app)
            .post('/api/v1/products')
            .send({
                name: 'MacBook',
                price: 120000,
                stock: 5,
                category: 'Electronics'
            })
            .expect(201);

        await request(app)
            .post('/api/v1/products')
            .send({
                name: 'Office Chair',
                price: 8000,
                stock: 10,
                category: 'Furniture'
            })
            .expect(201);

        const response = await request(app)
            .get('/api/v1/products?category=Electronics')
            .expect(200);

        expect(response.body.data).toHaveLength(1);
        expect(response.body.data[0].name).toBe('MacBook');
        expect(response.body.data[0].category).toBe('Electronics');
    });
});
