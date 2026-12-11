import { Router } from "express";

export function createHealthRouter({ isShuttingDown, readinessCheck }) {
  const router = Router();

  router.get("/healthz", (_req, res) => {
    res.status(200).json({ status: "ok", uptimeSec: Math.floor(process.uptime()) });
  });

  router.get("/readyz", async (req, res) => {
    if (isShuttingDown()) {
      return res.status(503).json({ status: "shutting_down", requestId: req.requestId });
    }

    const checks = readinessCheck ? await readinessCheck() : { store: "ok" };
    const ready = Object.values(checks).every((status) => status === "ok");

    return res.status(ready ? 200 : 503).json({
      status: ready ? "ready" : "degraded",
      checks,
      requestId: req.requestId
    });
  });

  return router;
}
