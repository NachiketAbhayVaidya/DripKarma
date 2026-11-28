const mongoose = require("mongoose");
module.exports = mongoose.model("Cart", new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    qty: { type: Number, min: 1, max: 10, default: 1 },
    size: { type: String, enum: ["S", "M", "L", "XL"], default: "M" },
  }],
}, { timestamps: true }));
