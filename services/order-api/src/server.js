import pino from "pino";
import { env } from "./config/env.js";
import { createApp } from "./app.js";
import { InMemoryOrderRepository } from "./repositories/order.repository.js";
import { OrderEventPublisher } from "./events/orderPublisher.js";
import { OrderService } from "./services/order.service.js";
import { makeOrderController } from "./controllers/order.controller.js";

const logger = pino({
  level: env.LOG_LEVEL,
  redact: ["req.headers.authorization", "req.headers.cookie"]
});

let shuttingDown = false;

const orderRepo = new InMemoryOrderRepository();
const eventPublisher = new OrderEventPublisher({
  logger,
  notificationServiceUrl: env.NOTIFICATION_SERVICE_URL,
  notificationTimeoutMs: env.NOTIFICATION_TIMEOUT_MS,
  sqsQueueUrl: env.SQS_ORDER_QUEUE_URL
});
const orderService = new OrderService({ orderRepo, eventPublisher, logger });
const orderController = makeOrderController(orderService);

const app = createApp({
  logger,
  orderController,
  isShuttingDown: () => shuttingDown,
  readinessCheck: async () => ({ store: "ok", publisher: "ok" })
});

const server = app.listen(env.PORT, () => {
  logger.info({ port: env.PORT, env: env.NODE_ENV }, "order-api started");
});

function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.warn({ signal }, "Shutdown signal received; draining in-flight requests");

  server.close((err) => {
    if (err) {
      logger.error({ err }, "Error while closing HTTP server");
      process.exitCode = 1;
    }
    logger.info("order-api stopped cleanly");
    process.exit();
  });

  setTimeout(() => {
    logger.error("Graceful shutdown exceeded timeout; forcing exit");
    process.exit(1);
  }, env.SHUTDOWN_TIMEOUT_MS).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
