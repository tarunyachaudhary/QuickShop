import Product from "./product.model.js";

// create product data
export const createProductService = async (productData) => {
    
    const product = await Product.create({
        name: productData.name,
        price: productData.price,
        stock: productData.stock,
        description: productData.description,
        category: productData.category
    });

    return product;
};
// Get products

export const getProductsService = async (query) => {

    const {
        category,
        minPrice,
        maxPrice,
        sort,
        page = 1,
        limit = 10
    } = query;

    // Filtering
    const filter = {};

    if (category) {
        filter.category = category;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
        filter.price = {};

        if (minPrice !== undefined) {
            filter.price.$gte = Number(minPrice);
        }

        if (maxPrice !== undefined) {
            filter.price.$lte = Number(maxPrice);
        }
    }

    // Sorting
    let sortOption = { createdAt: -1, _id: -1 };

    if (sort === 'price_asc') {
        sortOption = { price: 1, _id: 1 };
    } else if (sort === 'price_desc') {
        sortOption = { price: -1, _id: -1 };
    }

    // Pagination
    const pageNumber = page;
    const limitNumber = limit;

    const skip = (pageNumber - 1) * limitNumber;

    // Fetch products and count simultaneously
    const [products, totalProducts] = await Promise.all([
        Product.find(filter)
            .sort(sortOption)
            .skip(skip)
            .limit(limitNumber),

        Product.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(totalProducts / limitNumber);

    return {
        products,
        pagination: {
            currentPage: pageNumber,
            limit: limitNumber,
            totalProducts,
            totalPages,
            hasNextPage: pageNumber < totalPages,
            hasPrevPage: pageNumber > 1
        }
    };
};

// Get product by id service
export const getProductByIdService = async (id) => {
    
    const product = await Product.findById(id);

    return product;
};

// update product by id service
export const updateProductService = async (id,updateData) => {

    const updatedProduct = await Product.findByIdAndUpdate(
        id,
        updateData,
        {
            new:true,
            runValidators:true
        }
    )

    return updatedProduct;
}

// delete product by id service
export const deleteProductService = async (id) => {
    
    const deletedProduct = await Product.findByIdAndDelete(id);

    return deletedProduct
}