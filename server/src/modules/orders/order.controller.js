
import { sendResponse } from "../../utils/response.js";
import {
    cancelOrderService,
    createOrderService,
    getOrderByIdService,
    updateOrderStatusService,
    getMyOrdersService,
    getAllOrdersService
} from "./order.service.js";

// get order by id
export const getOrderById = async (req, res, next) => {
    try {
        const orderId = req.validatedParams.id;
        const userId = req.user.id;

        const order = await getOrderByIdService(orderId, userId);

        return sendResponse(
            res,
            200,
            true,
            'Order fetched successfully!',
            order
        );
    } catch (err) {
        return next(err);
    }
};

// create order
export const createOrder = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const order = await createOrderService(req.body, userId);

        return sendResponse(
            res,
            201,
            true,
            'order placed successfully!',
            order
        )
    }
    catch (err) {
        return next(err);
    }


}

// cancel order by id
export const cancelOrder = async (req, res, next) => {
    try {

        const orderId = req.params.id;
        const userId = req.user.id;

        const cancelledOrder = await cancelOrderService(orderId, userId);

        return sendResponse(
            res,
            200,
            true,
            'Order cancelled successfully!',
            cancelledOrder
        );
    }
    catch (err) {
        return next(err);
    }
}

// update order status(Admin)
export const updateOrderStatus = async (req, res, next) => {

    try {
        const orderId = req.params.id;
        const newStatus = req.body.status;

        const updatedOrder = await updateOrderStatusService(orderId, newStatus);

        return sendResponse(
            res,
            200,
            true,
            'Order status updated successfully!',
            updatedOrder
        );
    }
    catch (err) {
        return next(err);
    }
};

// get my order
export const getMyOrders = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const query = req.validatedQuery;

        const result = await getMyOrdersService(userId, query);

        return sendResponse(
            res,
            200,
            true,
            'Orders fetched successfully!',
            result.orders,
            result.pagination
        );
    } catch (err) {
        return next(err);
    }
};

// get all order controller(admin only)
export const getAllOrders = async (req, res, next) => {
    try {
        const query = req.validatedQuery;

        const result = await getAllOrdersService(query);

        return sendResponse(
            res,
            200,
            true,
            'All orders fetched successfully!',
            result.orders,
            result.pagination
        )
    }
    catch (err) {
        return next(err);
    }
};