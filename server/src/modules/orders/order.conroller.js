
import { sendResponse } from "../../utils/response";
import { createOrderService, getOrderByIdService } from "./order.service";

// get order by id
export const getOrderByID = async (req, res, next) => {
    try {

        // Extract order ID
        const orderID = req.params.order;

        // Extract authenticated user ID
        const userID = req.user.id;

        // Call service
        const order = await getOrderByIdService(orderID, userID);
        // Send response
        return sendResponse(
            res,
            200,
            true,
            'Orders fetched successfully!',
            order
        );

    }
    catch (err) {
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
