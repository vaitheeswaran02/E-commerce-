const mongoose = require("mongoose");
const Brand = mongoose.model(
  "BikeBrand",
  new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    key: { type: String, unique: true, required: true },
    categories: [String],
  }),
);
const Order = mongoose.model(
  "StoreOrder",
  new mongoose.Schema(
    {
      reference: {
        type: String,
        required: true,
        uppercase: true,
        trim: true,
        unique: true,
        maxLength: 80,
      },
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true,
      },
      name: { type: String, required: true },
      sku: { type: String, required: true },
      quantity: { type: Number, required: true, min: 1 },
      amountPaise: { type: Number, min: 1, required: true },
      status: {
        type: String,
        enum: ["confirmed", "paid", "cancelled", "refunded"],
        default: "confirmed",
      },
    },
    { timestamps: true },
  ),
);
module.exports = { Brand, Order };
