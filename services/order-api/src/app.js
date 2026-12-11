import express from "express";
import helmet from "helmet";
import pinoHttp from "pino-http";
import { correlationIdMiddleware } from "./middleware/correlationId.js";
import { createHealthRouter } from "./routes/health.routes.js";
import { createOrderRouter } from "./routes/order.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";

export function createApp({ logger, orderController, isShuttingDown, readinessCheck }) {
  const app = express();

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(express.json({ limit: "256kb" }));
  app.use(correlationIdMiddleware);

  app.use(
    pinoHttp({
      logger,
      genReqId: (req) => req.requestId,
      customLogLevel: (_req, res, err) => {
        if (err || res.statusCode >= 500) return "error";
        if (res.statusCode >= 400) return "warn";
        return "info";
      }
    })
  );

  app.use(createHealthRouter({ isShuttingDown, readinessCheck }));
  app.use("/api/v1/orders", createOrderRouter(orderController));

  app.use((req, res) => {
    res.status(404).json({
      error: "ROUTE_NOT_FOUND",
      message: `Cannot ${req.method} ${req.originalUrl}`,
      requestId: req.requestId
    });
  });

  app.use(errorHandler);
  return app;
}
