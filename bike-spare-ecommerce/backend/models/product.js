
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },

    slug: {
      
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Product description is required"],
    },

    brand: {
      type: String,
      required: [true, "Brand is required"],
      trim: true,
    },

    category: {
      
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },

    compatibleBikes: [String],

    price: {
      
      type: Number,
      required: true,
      min: 0,
    },

    wholesalePrice: {
      type: Number,
      min: 0,
    },

    stock: {
      
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    images: [String],

    sku: {
      type: String,
      required: [true, "SKU is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
