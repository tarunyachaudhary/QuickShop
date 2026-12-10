
import mongoose from 'mongoose';
import AppError from '../../utils/AppError.js';
import Product from '../products/product.model.js';
import Order from './order.model.js';
import orderTransitions from './order.transitions.js';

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

// cancel order service

export const cancelOrderService = async (orderId, userId) => {
    const session = await mongoose.startSession();

    try {
        let cancelledOrder;

        await session.withTransaction(async () => {

            // 1. Find order belonging to authenticated user
            const order = await Order.findOne({
                _id: orderId,
                user: userId
            }).session(session);

            if (!order) {
                throw new AppError('Order not found!', 404);
            }

            // 2. Check whether order can be cancelled
            if (!['pending', 'confirmed'].includes(order.status)) {
                throw new AppError(
                    'This order cannot be cancelled!',
                    409
                );
            }

            // 3. Atomically change order status
            const result = await Order.updateOne(
                {
                    _id: orderId,
                    user: userId,
                    status: { $in: ['pending', 'confirmed'] }
                },
                {
                    $set: { status: 'cancelled' }
                },
                { session }
            );

            // 4. Ensure only one cancellation succeeds
            if (result.modifiedCount !== 1) {
                throw new AppError(
                    'Order has already been cancelled or cannot be cancelled!',
                    409
                );
            }

            // 5. Restore stock for every ordered product
            for (const item of order.products) {

                const stockResult = await Product.updateOne(
                    {
                        _id: item.product
                    },
                    {
                        $inc: { stock: item.quantity }
                    },
                    { session }
                );

                if (stockResult.matchedCount !== 1) {
                    throw new AppError(
                        'Unable to restore stock for an ordered product!',
                        409
                    );
                }
            }

            // 6. Return updated order
            cancelledOrder = await Order.findById(orderId)
                .session(session);

        });

        return cancelledOrder;

    } finally {
        // 7. Always close session
        await session.endSession();
    }
};

// Update order status (Admin)
export const updateOrderStatusService = async (orderId, newStatus) => {

    const session = await mongoose.startSession();

    try {
        let updatedOrder;

        await session.withTransaction(async () => {

            // 1. Find existing order
            const order = await Order.findById(orderId)
                .session(session);

            if (!order) {
                throw new AppError('Order not found!', 404);
            }

            // 2. Check whether transition is allowed
            const allowedTransitions = orderTransitions[order.status];

            if (!allowedTransitions?.includes(newStatus)) {
                throw new AppError(
                    `Cannot change order status from ${order.status} to ${newStatus}!`,
                    409
                );
            }

            // 3. Atomically update status
            const result = await Order.findOneAndUpdate(
                {
                    _id: orderId,
                    status: order.status
                },
                {
                    $set: { status: newStatus }
                },
                {
                    new: true,
                    runValidators: true,
                    session
                }
            );

            // 4. Detect concurrent modification
            if (!result) {
                throw new AppError(
                    'Order status was modified by another request. Please try again!',
                    409
                );
            }

            updatedOrder = result;
        });

        return updatedOrder;

    } finally {
        // 5. Always close session
        await session.endSession();
    }
};

// get user order placed by it 

export const getMyOrdersService = async (userId, query) => {
    const page = query.page || 1;
    const limit = query.limit || 10;

    const skip = (page - 1) * limit;

    // Fetch orders and count them concurrently
    const [orders, totalOrders] = await Promise.all([
        Order.find({ user: userId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),

        Order.countDocuments({ user: userId })
    ]);

    const totalPages = Math.ceil(totalOrders / limit);

    return {
        orders,
        pagination: {
            totalOrders,
            totalPages,
            currentPage: page,
            limit
        }
    };
};

// get all order service (admin only)
export const getAllOrdersService = async (query) => {

    // 1. Extract query parameters
    const { status, page = 1, limit = 10 } = query;

    // 2. Build dynamic filter
    const filter = {};

    if (status) {
        filter.status = status;
    }

    // 3. Calculate pagination offset
    const skip = (page - 1) * limit;

    // 4. Fetch orders and count concurrently
    const [orders, totalOrders] = await Promise.all([

        Order.find(filter)
            .populate('user', 'name email')
            .populate('products.product', 'name price')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),

        Order.countDocuments(filter)
    ]);

    // 5. Calculate total pages
    const totalPages = Math.ceil(totalOrders / limit);

    // 6. Return orders and pagination metadata
    return {
        orders,
        pagination: {
            totalOrders,
            totalPages,
            currentPage: page,
            limit
        }
    };
};
