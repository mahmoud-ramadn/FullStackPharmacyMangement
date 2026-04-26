import express from "express";
import { ENV } from "./lib/env.js";
import { setServers } from "node:dns/promises";

import { connectDB } from "./db/connectDB.js";
import medicines from "./routes/medicines.route.js";
import medicinesCategories from "./routes/medicinesCategories.route.js";
import suppliers from "./routes/supplier.route.js";
import userRoutes from "./routes/user.route.js";
import authRoutes from "./routes/auth.route.js";
import salesRoutes from "./routes/sales.route.js";
import statsRoutes from "./routes/stats.route.js";
import purchaseRoutes from "./routes/purchase.route.js";
import cors from "cors";

setServers(["8.8.8.8", "8.8.4.4"]);

const app = express();
const PORT = ENV.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  if (!req.body) req.body = {};
  next();
});


const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:4173",
  ENV.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);


app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/medicines", medicines);
app.use("/api/medicinesCategories", medicinesCategories);
app.use("/api/suppliers", suppliers);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/sales", salesRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/purchases", purchaseRoutes);

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
  });
});
