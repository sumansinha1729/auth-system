const { sendError } = require("../utils/response");

// Joi schema validation middleware factory
const validate = (schema, property = "body") => {
  return (req, res, next) => {
    const { error } = schema.validate(req[property], { abortEarly: false });
    if (!error) return next();

    const errors = error.details.map((d) => d.message.replace(/"/g, ""));
    return sendError(res, 400, "Validation failed", errors);
  };
};

module.exports = validate;
