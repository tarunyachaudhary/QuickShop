
import mongoose from 'mongoose';
import AppError from '../../utils/AppError.js';
import Product from '../products/product.model.js';
import Order from './order.model.js';

// Get order by ID
export const getOrderByIdService = async (orderId, userId) => {
    const order = await Order.findOne({
        _id: orderId,
        user: userId
    });

    if (!order) {
        throw new AppError('Order not found!', 404);
    }

    return order;
};

// Create order using MongoDB transaction
export const createOrderService = async (orderData, userId) => {
    const session = await mongoose.startSession();

    let createdOrder;

    try {
        await session.withTransaction(async () => {
            const products = orderData.products;

            // Extract product IDs
            const productIds = products.map(item => item.product);

            // Validate product IDs
            if (productIds.some(id => !mongoose.isValidObjectId(id))) {
                throw new AppError('Invalid product ID!', 400);
            }

            // Reject duplicate product IDs
            if (new Set(productIds).size !== productIds.length) {
                throw new AppError(
                    'Duplicate products are not allowed!',
                    400
                );
            }

            // Fetch products inside transaction
            const dbProducts = await Product.find({
                _id: { $in: productIds }
            }).session(session);

            // Check whether all products exist
            if (dbProducts.length !== productIds.length) {
                throw new AppError(
                    'One or more products were not found!',
                    404
                );
            }

            // Create product lookup map
            const productMap = new Map(
                dbProducts.map(product => [
                    product._id.toString(),
                    product
                ])
            );

            let totalAmount = 0;

            // Store purchase-time product information
            const orderProducts = [];

            // Deduct stock and capture prices
            for (const item of products) {
                const product = productMap.get(item.product);

                // Atomically deduct stock
                const result = await Product.updateOne(
                    {
                        _id: product._id,
                        stock: { $gte: item.quantity }
                    },
                    {
                        $inc: { stock: -item.quantity }
                    },
                    { session }
                );

                // Check whether stock was deducted
                if (result.modifiedCount !== 1) {
                    throw new AppError(
                        `Insufficient stock for ${product.name}`,
                        409
                    );
                }

                // Capture current database price
                const unitPrice = product.price;

                // Calculate subtotal using snapshot price
                const subtotal = unitPrice * item.quantity;

                totalAmount += subtotal;

                // Build order item with price snapshot
                orderProducts.push({
                    product: product._id,
                    quantity: item.quantity,
                    unitPrice
                });
            }

            // Create order inside the same transaction
            const orders = await Order.create(
                [{
                    user: userId,
                    products: orderProducts,
                    totalAmount
                }],
                { session }
            );

            createdOrder = orders[0];
        });

        return createdOrder;

    } finally {
        // Always close database session
        await session.endSession();
    }
};
