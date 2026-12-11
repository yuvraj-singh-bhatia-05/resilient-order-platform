import crypto from "node:crypto";

export class OrderService {
  constructor({ orderRepo, eventPublisher, logger }) {
    this.orderRepo = orderRepo;
    this.eventPublisher = eventPublisher;
    this.logger = logger;
  }

  async createOrder({ input, idempotencyKey, requestId }) {
    if (idempotencyKey) {
      const existing = await this.orderRepo.findByIdempotencyKey(idempotencyKey);
      if (existing) {
        this.logger.info(
          { orderId: existing.orderId, idempotencyKey, requestId },
          "Idempotent replay detected; returning existing order"
        );
        return { order: existing, deduplicated: true };
      }
    }

    const totalAmountMinor = input.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPriceMinor,
      0
    );

    const order = {
      orderId: `ord_${crypto.randomUUID()}`,
      customerId: input.customerId,
      customerEmail: input.customerEmail,
      currency: input.currency,
      items: input.items,
      totalAmountMinor,
      status: "CREATED",
      idempotencyKey: idempotencyKey ?? null,
      createdAt: new Date().toISOString()
    };

    await this.orderRepo.save(order);

    await this.eventPublisher.publishOrderCreated({
      eventId: `evt_${crypto.randomUUID()}`,
      eventType: "OrderCreated",
      occurredAt: new Date().toISOString(),
      requestId,
      payload: {
        orderId: order.orderId,
        customerId: order.customerId,
        customerEmail: order.customerEmail,
        currency: order.currency,
        totalAmountMinor: order.totalAmountMinor,
        itemCount: order.items.length
      }
    });

    this.logger.info(
      { orderId: order.orderId, totalAmountMinor, currency: order.currency, requestId },
      "Order created and OrderCreated event published"
    );

    return { order, deduplicated: false };
  }

  async getOrderById(orderId) {
    return this.orderRepo.findById(orderId);
  }
}
