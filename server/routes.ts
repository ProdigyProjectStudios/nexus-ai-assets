import type { Express } from "express";
import { createServer, type Server } from "http";
import cors from "cors";

import authRoutes from "./routes/auth";
import projectsRoutes from "./routes/projects";
import roadmapRoutes from "./routes/roadmap";
import chatRoutes from "./routes/chat";
import paymentsRoutes from "./routes/payments";
import servicesRoutes from "./routes/services";
import adminRoutes from "./routes/admin";
import clientRoutes from "./routes/client";
import aiRoutes from "./routes/ai";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.use(cors());

  app.use("/api/auth", authRoutes);
  app.use("/api/admin/projects", projectsRoutes);
  app.use("/api/roadmap", roadmapRoutes);
  app.use("/api/chat", chatRoutes);
  app.use("/api", paymentsRoutes);
  app.use("/api", servicesRoutes);
  app.use("/api/admin", adminRoutes);
  app.use("/api/client", clientRoutes);
  app.use("/api/ai", aiRoutes);

  app.use("/api/*", (req, res) => {
    return res.status(404).json({
      success: false,
      message: "API route not found",
      data: {},
    });
  });

  return httpServer;
}
