const router = require("express").Router();
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { Brand, Order } = require("../models/store");
const User = require("../models/user");
const Product = require("../models/product");
const clean = (value) =>
  typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";

router.get("/catalogue", async (req, res) => {
  res.json({
    brands: await Brand.find({}, "name categories").sort({ name: 1 }).lean(),
  });
});
router.use("/admin", protect, adminOnly);
router.get("/admin/developer", (req, res) => {
  res.set("Cache-Control", "no-store").json({
    name: "Vaitheeswaran",
    phone: "+91 9791023326",
    email: "vaitheeswaran.devp@gmail.com",
    photo: "",
  });
});
router.post("/admin/brands", async (req, res) => {
  const name = clean(req.body?.name),
    category = clean(req.body?.category);
  if (!name || name.length > 80 || category.length > 80)
    return res
      .status(400)
      .json({
        message: "Enter a brand and use at most 80 characters per name.",
      });
  const key = name.toLowerCase();
  const existing = await Brand.findOne({ key });
  if (
    existing &&
    (!category ||
      existing.categories.some(
        (c) => c.toLowerCase() === category.toLowerCase(),
      ))
  )
    return res.status(409).json({ message: "Already in the catalogue." });
  const changes = { $setOnInsert: { name, key } };
  if (category) changes.$addToSet = { categories: category };
  const brand = await Brand.findOneAndUpdate({ key }, changes, {
    upsert: true,
    returnDocument: "after",
    runValidators: true,
  });
  res.status(201).json({ brand });
});
router.get("/admin/summary", async (req, res) => {
  const offset = 330 * 60000;
  const midnight = new Date(
    Math.floor((Date.now() + offset) / 86400000) * 86400000 - offset,
  );
  const [customers, signedIn, stats] = await Promise.all([
    User.countDocuments({ role: "customer" }),
    User.countDocuments({ role: "customer", lastLoginAt: { $gte: midnight } }),
    Order.aggregate([
      { $match: { status: { $in: ["confirmed", "paid"] } } },
      {
        $group: {
          _id: null,
          orders: { $sum: 1 },
          revenue: {
            $sum: { $cond: [{ $eq: ["$status", "paid"] }, "$amountPaise", 0] },
          },
        },
      },
    ]),
  ]);
  res.json({
    customers,
    signedIn,
    orders: stats[0]?.orders ?? 0,
    revenue: (stats[0]?.revenue ?? 0) / 100,
  });
});
router.get("/admin/orders", async (req, res) =>
  res.json({ orders: await Order.find().sort({ createdAt: -1 }).lean() }),
);
router.post("/admin/orders", async (req, res) => {
  const { product, quantity, amountPaise, reference } = req.body || {};
  if (
    typeof product !== "string" ||
    !clean(reference) ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1 ||
    !Number.isSafeInteger(amountPaise) ||
    amountPaise < 1
  )
    return res
      .status(400)
      .json({ message: "Check the order reference, quantity and total." });
  const part = await Product.findOne({ _id: product, isActive: true });
  if (!part) return res.status(404).json({ message: "Product unavailable." });
  const order = await Order.create({
    product,
    quantity,
    amountPaise,
    reference: clean(reference),
    name: part.name,
    sku: part.sku,
  });
  res.status(201).json({ order });
});
router.patch("/admin/orders/:id", async (req, res) => {
  const status = req.body?.status;
  if (!["paid", "cancelled", "refunded"].includes(status))
    return res.status(400).json({ message: "Invalid status." });
  const order = await Order.findOneAndUpdate(
    {
      _id: req.params.id,
      status: status === "refunded" ? "paid" : "confirmed",
    },
    { $set: { status } },
    { returnDocument: "after", runValidators: true },
  );
  if (!order)
    return res
      .status(409)
      .json({ message: "Order status changed. Refresh and try again." });
  res.json({ order });
});
router.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.code === 11000)
    return res
      .status(409)
      .json({ message: "This entry already exists. Use a unique reference." });
  if (["ValidationError", "CastError"].includes(err.name))
    return res.status(400).json({ message: "Invalid entry." });
  res.status(500).json({ message: "Unable to process the request." });
});
module.exports = router;

