
export const validate = (schema) => {

    return (req, res, next) => {
        // 1. Validate req.body using schema.safeParse()
        const result = schema.safeParse(req.body);

        // 2. If validation fails, return status 400 and include the validation errors.
        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "validation failed!",
                error: result.error.issues
            });
        }

        // 3. If validation succeeds, call next()
        req.body = result.data;
        next();

    }
}

export const validateQuery = (schema) => {
    return (req, res, next) => {

        const result = schema.safeParse(req.query);

        // If validation fails, return status 400 and include the validation errors.
        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "validation failed!",
                error: result.error.issues
            });
        }

        // If valid, pass validated data forward.
        req.validatedQuery = result.data;
        next()
    }
}

export const validateParams = (schema) => {
    return (req, res, next) => {
        const result = schema.safeParse(req.params);

        // If validation fails, return status 400 and include the validation errors.
        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "validation failed!",
                error: result.error.issues
            });
        }

        // Store validated parameters
        req.validatedParams = result.data;
        next()
    }

}