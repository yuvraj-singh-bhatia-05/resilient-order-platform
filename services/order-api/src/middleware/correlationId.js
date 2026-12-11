import crypto from "node:crypto";

export function correlationIdMiddleware(req, res, next) {
  const incomingId = req.header("x-request-id")?.trim();
  const requestId = incomingId && incomingId.length <= 128 ? incomingId : crypto.randomUUID();

  req.requestId = requestId;
  res.setHeader("X-Request-Id", requestId);
  next();
}
