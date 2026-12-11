export const validate = (schema, source = "body") => {
  return (req, res, next) => {
    const target = req[source] ?? req.body;
    const { error, value } = schema.validate(target, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const message = error.details.map((detail) => detail.message).join(", ");
      return res.status(400).json({
        success: false,
        message,
      });
    }

    if (source === "query") {
      Object.assign(req.query, value);
    } else {
      req[source] = value;
    }

    next();
  };
};