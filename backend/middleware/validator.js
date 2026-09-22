import { errorResponse } from './responseHandler.js';

export const validateRequest = (schema, source = 'body') => {
    return (req, res, next) => {
        const payload = source === 'query' ? req.query : source === 'params' ? req.params : req.body;
        const { error, value } = schema.validate(payload, { abortEarly: false, stripUnknown: true });
        if (error) {
            const errors = error.details.map((detail) => ({
                field: detail.path.join('.'),
                message: detail.message
            }));
            return errorResponse(res, 400, 'Validation Error', errors);
        }
        if (source === 'query') {
            for (const key of Object.keys(req.query)) {
                delete req.query[key];
            }
            Object.assign(req.query, value);
        }
        else if (source === 'params') req.params = value;
        else req.body = value;
        next();
    };
};
