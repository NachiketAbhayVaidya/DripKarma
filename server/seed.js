// Fills an empty database with T-shirts and hoodies. Run: npm run seed  (add --reset to wipe first)
require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");

const data = [
  {
    type: "tee",
    name: "Boxy Tee",
    price: 1490,
    color: "#e8e7e3",
    description: "Heavyweight cotton with a relaxed, everyday fit.",
    image: "https://images.unsplash.com/photo-1627225924765-552d49cf47ad?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&q=80&w=400",
    mode: "keep",
    imageCredit: "Bao Bao on Unsplash",
    imageCreditUrl: "https://unsplash.com/@baobao_2411?utm_source=dripkarma&utm_medium=referral",
    placement: "rail",
  },
  {
    type: "tee",
    name: "Graphic Tee",
    price: 1690,
    color: "#e8e7e3",
    description: "A clean relaxed-fit tee in soft cotton.",
    image: "https://images.unsplash.com/photo-1616006897093-5e4635c0de35?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&q=80&w=400",
    mode: "keep",
    imageCredit: "The Graphic Space on Unsplash",
    imageCreditUrl: "https://unsplash.com/@thegraphicspace?utm_source=dripkarma&utm_medium=referral",
    placement: "cards",
  },
  {
    type: "hood",
    name: "Core Hoodie",
    price: 3200,
    color: "#f0efed",
    description: "A soft fleece hoodie with an easy oversized fit.",
    image: "https://images.unsplash.com/photo-1620799140188-3b2a02fd9a77?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&q=80&w=400",
    mode: "keep",
    imageCredit: "Mediamodifier on Unsplash",
    imageCreditUrl: "https://unsplash.com/@mediamodifier?utm_source=dripkarma&utm_medium=referral",
    placement: "rail",
  },
  {
    type: "hood",
    name: "Studio Hoodie",
    price: 3490,
    color: "#a9a9a9",
    description: "A heavyweight layer in a relaxed fit.",
    image: "https://images.unsplash.com/photo-1564557287817-3785e38ec1f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&q=80&w=400",
    mode: "keep",
    imageCredit: "The Ian on Unsplash",
    imageCreditUrl: "https://unsplash.com/@theian20?utm_source=dripkarma&utm_medium=referral",
    placement: "cards",
  },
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
