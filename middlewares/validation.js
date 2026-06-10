import HttpErrors from "http-errors";

export default (schema, source) => {
    return (req, res, next) => {
        const { error } = schema.validate(req[source]);

        if (error) {
            return next(
                new HttpErrors(422, error.details[0].message)
            );
        }

        next();
    };
};