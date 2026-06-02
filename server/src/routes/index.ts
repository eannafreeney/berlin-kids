import { createRoute } from "hono-fsr";

export const GET = createRoute((c) => {
  return c.json({ ok: true, service: "server", basePath: "/api" });
});
