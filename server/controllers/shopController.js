import { Product, Cart, Orders, Admin, User } from "../models/Schema.js";

export const getProducts = async (req, res) => {
  try {
    const { category, gender, search, sort } = req.query;
    const query = {};

    if (category && category !== "All") {
      query.category = new RegExp(`^${category}$`, "i");
    }
    if (gender && gender !== "All") {
      query.gender = new RegExp(`^${gender}$`, "i");
    }
    if (search) {
      query.$or = [
        { title: new RegExp(search, "i") },
        { description: new RegExp(search, "i") },
        { category: new RegExp(search, "i") }
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === "price_asc") sortOption = { price: 1 };
    if (sort === "price_desc") sortOption = { price: -1 };
    if (sort === "discount") sortOption = { discount: -1 };

    const products = await Product.find(query).sort(sortOption);
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!updated) return res.status(404).json({ message: "Product not found" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const getCart = async (req, res) => {
  try {
    const items = await Cart.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const addToCart = async (req, res) => {
  try {
    const item = await Cart.create({ ...req.body, userId: req.user._id });
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const removeFromCart = async (req, res) => {
  try {
    await Cart.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({ message: "Removed from cart" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const placeOrder = async (req, res) => {
  try {
    const { name, email, mobile, address, pincode, paymentMethod = "cod", items } = req.body;
    const cartItems = items && items.length > 0 ? items : await Cart.find({ userId: req.user._id });

    if (!cartItems.length) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    const createdOrders = await Promise.all(
      cartItems.map((item) =>
        Orders.create({
          userId: req.user._id,
          name,
          email,
          mobile,
          address,
          pincode,
          title: item.title,
          description: item.description || "",
          mainImg: item.mainImg || "",
          size: item.size || "M",
          quantity: item.quantity || 1,
          price: item.price,
          discount: item.discount || 0,
          paymentMethod,
          orderStatus: "order placed"
        })
      )
    );

    await Cart.deleteMany({ userId: req.user._id });
    res.status(201).json(createdOrders);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const getUserOrders = async (req, res) => {
  try {
    const orders = await Orders.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Orders.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const updated = await Orders.findByIdAndUpdate(
      req.params.id,
      { orderStatus: req.body.orderStatus },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Order not found" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const getAdminSummary = async (req, res) => {
  try {
    const [totalUsers, totalProducts, totalOrders, adminDoc] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Orders.countDocuments(),
      Admin.findOne()
    ]);
    res.json({
      totalUsers,
      totalProducts,
      totalOrders,
      banner: adminDoc?.banner || "",
      categories: adminDoc?.categories || []
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateBanner = async (req, res) => {
  try {
    let adminDoc = await Admin.findOne();
    if (!adminDoc) {
      adminDoc = await Admin.create({ banner: req.body.banner });
    } else {
      adminDoc.banner = req.body.banner;
      await adminDoc.save();
    }
    res.json(adminDoc);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
