
// create product validator
export const validateCreateProduct = (req, res,next) => {
    
    const { name, price, stock, description, category } = req.body;

    const errors = [];

    // validate name
    if (typeof name !== 'string' || name.trim() === "") {
        errors.push('Name must be non-empty string!');
    }

    // validate price
    if (price < 1 || typeof price !== 'number' || !Number.isFinite(price)) { 
        errors.push('Price must be a number greater than or equal to 1!');
    }

    // validate stock
    if (typeof stock !== 'number' || stock < 0 || !Number.isFinite(stock)) {
        errors.push('Stock must be a number greater than or equal to 0!');
    }

    // validate optional description
    if (typeof description !== 'string' && description !== undefined) {
        errors.push('Description must be string!')
    }

    // validate category
    if (typeof category !== 'string' || category.trim() === '') {
        errors.push('Category must be a non-empty string');
    }


    // return error if validation fails
    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: 'validation fails!',
            errors
        });
    }

    next();
}

// update product validator
export const validateUpdateProduct = (req, res, next) => {
    const { name, price, stock, category, description } = req.body;

    const errors = [];

    // Allowed filed to update
    const allowedFileds = [
        'name',
        'price',
        'stock',
        'description',
        'category'
    ];

    // reject fields that are not allowed
    const invalidField = Object.keys(req.body).filter(
        field => !allowedFileds.includes(field)
    );

    if (invalidField.length > 0) {
        errors.push(`These fields cannot be updated ${invalidField.join(', ')}`);
    }

    // Reject empty updates
    if (Object.keys(req.body).length === 0) {
        errors.push("At least one field is required!");
    }

    // validate name if provided
    if (name!==undefined && (typeof name !== 'string' || name.trim() === '')) {
        errors.push('Name must be non-empty string!');
    }

    // validate price if provided
    if (price !== undefined && (price < 1 || typeof price !== 'number' || !Number.isFinite(price))) {
        errors.push('Price must be a number greater than or equal to 1!');
    }

    // validate stock if provided
    if (stock !== undefined && (typeof stock !== 'number' || stock < 0 || !Number.isFinite(stock))) {
        errors.push('Stock must be a number greater than or equal to 0!');
    }

    // validate description only if provided
    if (description !== undefined && typeof description !== 'string') {
        errors.push('Description must be string!')
    }

    // validate category if provided
    if (category !== undefined && (typeof category !== 'string' || category.trim() === '')) {
        errors.push('Category must be a non-empty string');
    }

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: 'validatin failed!',
            errors
        })
    }

    next();

};
