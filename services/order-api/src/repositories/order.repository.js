// to be used until DB is not configured
export class InMemoryOrderRepository {
  constructor() {
    this.ordersById = new Map();
    this.orderIdByIdempotencyKey = new Map();
  }

  async save(order) {
    this.ordersById.set(order.orderId, { ...order });
    if (order.idempotencyKey) {
      this.orderIdByIdempotencyKey.set(order.idempotencyKey, order.orderId);
    }
    return order;
  }

  async findById(orderId) {
    const found = this.ordersById.get(orderId);
    return found ? { ...found } : null;
  }

  async findByIdempotencyKey(idempotencyKey) {
    const orderId = this.orderIdByIdempotencyKey.get(idempotencyKey);
    if (!orderId) return null;
    return this.findById(orderId);
  }
}

