import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import shopRoutes from "./routes/shopRoutes.js";

dotenv.config({ path: "./.env" });

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("ShopEZ API running");
});

app.use("/api", shopRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: err.message || "Server error" });
});

const connectToMongo = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to your MongoDB database successfully");
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
  }
};

connectToMongo().then(() => {
  app.listen(PORT, () => {
    console.log(`App server is running on port ${PORT}`);
  });
});
