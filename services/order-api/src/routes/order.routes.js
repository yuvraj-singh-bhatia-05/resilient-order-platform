import { Router } from "express";
import { validateBody } from "../middleware/validate.js";
import { createOrderSchema } from "../controllers/order.controller.js";

export function createOrderRouter(orderController) {
  const router = Router();
  router.post("/", validateBody(createOrderSchema), orderController.create);
  router.get("/:orderId", orderController.getById);
  return router;
}
