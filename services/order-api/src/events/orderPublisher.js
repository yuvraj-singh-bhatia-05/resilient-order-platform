export class OrderEventPublisher {
  constructor({ logger, notificationServiceUrl, notificationTimeoutMs, sqsQueueUrl }) {
    this.logger = logger;
    this.notificationServiceUrl = notificationServiceUrl?.replace(/\/+$/, "");
    this.notificationTimeoutMs = notificationTimeoutMs;
    this.sqsQueueUrl = sqsQueueUrl;
  }

  async publishOrderCreated(event) {
    if (this.sqsQueueUrl) {
      // to be used when AWS queue is ready
      this.logger.info(
        { eventId: event.eventId, orderId: event.payload.orderId, queueUrl: this.sqsQueueUrl },
        "SQS publisher mode configured; ready for SendMessageCommand"
      );
      return;
    }

    if (this.notificationServiceUrl) {
      try {
        const res = await fetch(`${this.notificationServiceUrl}/api/v1/notifications/order-confirmation`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Request-Id": event.requestId,
            "Idempotency-Key": event.eventId
          },
          body: JSON.stringify({
            orderId: event.payload.orderId,
            customerId: event.payload.customerId,
            customerEmail: event.payload.customerEmail,
            totalAmountMinor: event.payload.totalAmountMinor,
            currency: event.payload.currency
          }),
          signal: AbortSignal.timeout(this.notificationTimeoutMs)
        });

        if (!res.ok) {
          this.logger.warn(
            { status: res.status, eventId: event.eventId, orderId: event.payload.orderId },
            "Notification service returned non-OK status during event dispatch"
          );
        }
      } catch (err) {
        this.logger.warn(
          { err, eventId: event.eventId, orderId: event.payload.orderId },
          "Notification service call timed out or failed; order still persisted"
        );
      }
      return;
    }

    this.logger.info({ event }, "OrderCreated event emitted (stdout mode)");
  }
}
