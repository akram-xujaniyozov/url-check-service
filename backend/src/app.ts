import express, { Express, NextFunction, Request, Response } from "express";
import cors from "cors";
import jobsRoutes from "./routes/jobs.routes";

const app = express();

app.use(cors());
app.use(express.json());
app.set("etag", false);

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.use("/api/jobs", jobsRoutes);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "Not found" });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

export default app;
