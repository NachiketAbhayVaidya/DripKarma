// Fills the database with the six starter pieces. Run: npm run seed  (add --reset to wipe first)
require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");

const data = [
  { type: "tee", name: "Boxy Tee", price: 1490, color: "#d4ff3a", description: "240 GSM cotton with a dropped shoulder. Heavy enough to hold its shape." },
  { type: "hood", name: "Heavy Hoodie", price: 3200, color: "#ff5a36", description: "Brushed fleece, double-layer hood and a deep pouch pocket." },
  { type: "cargo", name: "Cargo Trousers", price: 2900, color: "#b9a8ff", description: "Relaxed taper with roomy side pockets and a soft twill finish." },
  { type: "bomber", name: "Bomber Jacket", price: 5400, color: "#7dd3c0", description: "Water-resistant shell, ribbed hem and a matte zip." },
  { type: "shoe", name: "Court Sneakers", price: 3800, color: "#ffd23f", description: "Cushioned sole, clean leather upper, goes with everything here." },
  { type: "cap", name: "Dad Cap", price: 990, color: "#ff8fb1", description: "Six-panel washed cotton with an adjustable strap." },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  if (process.argv.includes("--reset")) await Product.deleteMany({});
  if ((await Product.countDocuments()) === 0) {
    await Product.insertMany(data);
    console.log("Seeded", data.length, "products");
  } else console.log("Products already exist. Use --reset to wipe and reseed.");
  await mongoose.disconnect();
})();
