export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        message: "Invalid request payload",
        details: result.error.flatten().fieldErrors,
        requestId: req.requestId
      });
    }
    req.validatedBody = result.data;
    return next();
  };
}
