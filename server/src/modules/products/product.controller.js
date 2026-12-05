
import {
    createProductService,
    getProductByIdService,
    updateProductService,
    deleteProductService,
    getProductsService
} from "./product.service.js";

import { sendResponse } from "../../utils/response.js";

//create a new product
export const createProduct = async (req, res, next) => {
    try {
        const product = await createProductService(req.body);
    
        return sendResponse(
            res,
            201,
            true,
            'product created successfully!',
            product
        );
    }
    catch (error) {
        next(error);
    }
};

// Get products with filtering, sorting and pagination
export const getProducts = async (req, res, next) => {
    try {
        const result = await getProductsService(req.validatedQuery);

        return sendResponse(
            res,
            200,
            true,
            'products fetched successfully!',
            result.products,
            result.pagination
        );
        
    } catch (error) {
        next(error);
    }
};

// Get product by ID
export const getProductById = async (req, res, next) => {
    try {
        const { id } = req.validatedParams;

        const product = await getProductByIdService(id);

        if (!product) {
            return sendResponse(
                res,
                404,
                false,
                'product not found!'
            );
        }

        return sendResponse(
            res,
            200,
            true,
            'product fetched with the given ID!',
            product
        );

    } catch (error) {
        next(error)
    }
};

//update a product
export const updateProduct = async (req, res, next) => {
    try {
    
        const { id } = req.validatedParams;
        const updateData = req.body;

        // call service
        const updatedProduct = await updateProductService(id,updateData)

        if (!updatedProduct) {
            return sendResponse(
                res,
                404,
                false,
                'product not found!'
            );
        }

        return sendResponse(
            res,
            200,
            true,
            'product updated successfully!',
            updatedProduct
        )
    }
    catch (error) {
        next(error);
    }
};

// delete product
export const deleteProduct = async (req, res, next) => {
    try {
        const { id } = req.validatedParams;

        const deletedProduct = await deleteProductService(id);

        if (!deletedProduct) {
            return sendResponse(
                res,
                404,
                false,
                'product not found!'
            );
        }

        return sendResponse(
            res,
            200,
            true,
            'product deleted successfully!',
            deletedProduct
        )
    } catch (error) {
         next(error);
    }
};

