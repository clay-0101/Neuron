import app from "../backend/src/app.js";
import { connectDatabase } from "../backend/src/config/db.js";

// Reuse the DB connection between requests (serverless functions restart often)
let ready;

export default async function handler(req, res) {
  try {
    ready ??= connectDatabase();
    await ready;
  } catch (error) {
    ready = undefined; // retry on the next request
    return res.status(500).json({ success: false, message: "Database unavailable" });
  }
  return app(req, res);
}