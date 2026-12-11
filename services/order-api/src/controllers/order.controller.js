import { z } from "zod";

export const createOrderSchema = z.object({
  customerId: z.string().trim().min(1).max(300),
  customerEmail: z.string().trim().email().max(254),
  currency: z.enum(["INR", "USD"]).default("INR"),
  items: z
    .array(
      z.object({
        sku: z.string().trim().min(1).max(64),
        quantity: z.number().int().positive().max(1000),
        unitPriceMinor: z.number().int().nonnegative()
      })
    )
    .min(1)
    .max(50)
});

export function makeOrderController(orderService) {
  return {
    async create(req, res, next) {
      try {
        const idempotencyKey = req.header("idempotency-key")?.trim();
        const { order, deduplicated } = await orderService.createOrder({
          input: req.validatedBody,
          idempotencyKey,
          requestId: req.requestId
        });

        return res.status(deduplicated ? 200 : 201).json({
          data: order,
          deduplicated,
          requestId: req.requestId
        });
      } catch (err) {
        return next(err);
      }
    },

    async getById(req, res, next) {
      try {
        const order = await orderService.getOrderById(req.params.orderId);
        if (!order) {
          return res.status(404).json({
            error: "NOT_FOUND",
            message: "Order not found",
            requestId: req.requestId
          });
        }

        return res.status(200).json({
          data: order,
          requestId: req.requestId
        });
      } catch (err) {
        return next(err);
      }
    }
  };
}
