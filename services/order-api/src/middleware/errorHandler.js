export function errorHandler(err, req, res, _next) {
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({
      error: "INVALID_JSON",
      message: "Malformed JSON request body",
      requestId: req.requestId
    });
  }

  const statusCode = Number.isInteger(err?.statusCode) ? err.statusCode : 500;
  const errorCode = err?.code || (statusCode >= 500 ? "INTERNAL_SERVER_ERROR" : "REQUEST_ERROR");
  const message =
    statusCode >= 500 && process.env.NODE_ENV === "production"
      ? "An unexpected error occurred"
      : err?.message || "An unexpected error occurred";

  req.log?.error({ err, statusCode, requestId: req.requestId }, "Unhandled request error");

  return res.status(statusCode).json({
    error: errorCode,
    message,
    requestId: req.requestId
  });
}
