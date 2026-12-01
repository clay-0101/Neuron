import express from "express";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import { config } from "./config/env.js";
import routes from "./routes/index.routes.js";
import { notFound } from "./middleware/notFound.middleware.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import dns from "node:dns";
import { connectDatabase } from "./config/db.js";



dns.setServers(["8.8.8.8", "1.1.1.1"]);

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

let dbReady;
app.use(async (req, res, next) => {
  try {
    dbReady ??= connectDatabase();
    await dbReady;
    next();
  } catch (error) {
    dbReady = undefined; // retry on the next request
    next(error);
  }
});
app.use(morgan(config.nodeEnv === "production" ? "combined" : "dev"));
app.use("/api/v1", routes);
app.use(notFound);
app.use(errorMiddleware);

export default app;
