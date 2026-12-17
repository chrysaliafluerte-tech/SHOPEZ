import express from "express";
import { register, login, getUsers } from "../controllers/userController.js";
import {
  getProducts,
  createProduct,
  updateProduct,
  getCart,
  addToCart,
  removeFromCart,
  placeOrder,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
  getAdminSummary,
  updateBanner
} from "../controllers/shopController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Auth & Users
router.post("/auth/register", register);
router.post("/auth/login", login);
router.get("/users", protect, adminOnly, getUsers);

// Products
router.get("/products", getProducts);
router.post("/products", protect, adminOnly, createProduct);
router.put("/products/:id", protect, adminOnly, updateProduct);

// Cart & Orders
router.get("/cart", protect, getCart);
router.post("/cart", protect, addToCart);
router.delete("/cart/:id", protect, removeFromCart);

router.post("/orders", protect, placeOrder);
router.get("/orders/my", protect, getUserOrders);
router.get("/orders", protect, adminOnly, getAllOrders);
router.patch("/orders/:id/status", protect, adminOnly, updateOrderStatus);

// Admin dashboard
router.get("/admin/summary", protect, adminOnly, getAdminSummary);
router.put("/admin/banner", protect, adminOnly, updateBanner);

export default router;
