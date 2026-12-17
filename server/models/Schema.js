import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    usertype: { type: String, enum: ["customer", "admin"], default: "customer" }
  },
  { timestamps: true }
);

const adminSchema = new mongoose.Schema(
  {
    banner: { type: String, default: "" },
    categories: { type: [String], default: ["Fashion", "Electronics", "Mobiles", "Groceries", "Sports Equipments"] }
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    mainImg: { type: String, default: "" },
    carousel: { type: [String], default: [] },
    sizes: { type: [String], default: ["S", "M", "L", "XL"] },
    category: { type: String, required: true, trim: true },
    gender: { type: String, default: "Unisex" },
    price: { type: Number, required: true },
    discount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

const cartSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    mainImg: { type: String, default: "" },
    size: { type: String, default: "M" },
    quantity: { type: Number, required: true, default: 1 },
    price: { type: Number, required: true },
    discount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

const orderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    mobile: { type: String, required: true },
    address: { type: String, required: true },
    pincode: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    mainImg: { type: String, default: "" },
    size: { type: String, default: "M" },
    quantity: { type: Number, required: true, default: 1 },
    price: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    paymentMethod: { type: String, default: "cod" },
    orderDate: { type: String, default: () => new Date().toISOString().slice(0, 10) },
    deliveryDate: { type: String, default: "" },
    orderStatus: { type: String, default: "order placed" }
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
export const Admin = mongoose.model("Admin", adminSchema);
export const Product = mongoose.model("Product", productSchema);
export const Cart = mongoose.model("Cart", cartSchema);
export const Orders = mongoose.model("Orders", orderSchema);
