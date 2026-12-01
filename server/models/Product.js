const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["tee", "hood", "cargo", "bomber", "shoe", "cap"], default: "tee" },
    name: { type: String, required: true, trim: true, maxlength: 28 },
    price: { type: Number, required: true, min: 0 },
    description: { type: String, trim: true, maxlength: 90, default: "New drop." },
    color: { type: String, match: /^#[0-9a-fA-F]{6}$/, default: "#ff5a36" },
    mode: { type: String, enum: ["cutout", "keep", "light", "dark"], default: "cutout" }, // photo handling: cutout removes the background
    image: { type: String, maxlength: 2000000, default: "" },          // base64 data URL (optional)
    imageCredit: { type: String, trim: true, maxlength: 100, default: "" },
    imageCreditUrl: { type: String, trim: true, maxlength: 400, default: "" },
    placement: { type: String, enum: ["rail", "cards"], default: "cards" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
