require("dotenv").config({
  path: require("node:path").join(__dirname, ".env"),
});
const mongoose = require("mongoose");
const Product = require("./models/product");

const bikes = [
  ["Hero", "Xtreme 160R", "HER"],
  ["Honda", "Hornet 2.0", "HON"],
  ["Royal Enfield", "Classic 350", "RE"],
  ["Jawa", "42", "JAW"],
  ["Triumph", "Speed 400", "TRI"],
  ["Bajaj", "Pulsar 150", "BAJ"],
  ["Suzuki", "Gixxer", "SUZ"],
  ["TVS", "Apache RTR 160", "TVS"],
  ["Yamaha", "FZ-S", "YAM"],
  ["Mahindra", "Mojo", "MAH"],
  ["KTM", "Duke 200", "KTM"],
];
const parts = [
  [
    "Silencer",
    "Exhaust Silencer",
    "A replacement motorcycle exhaust silencer.",
    [2200, 2600, 3900, 3700, 4800],
  ],
  [
    "Transmission",
    "Chain and Sprocket Kit",
    "A drive chain with front and rear sprockets.",
    [1250, 1550, 2100, 1850, 2700],
  ],
  [
    "Indicators and Headlight",
    "Headlight and Indicator Set",
    "A headlight and two front turn indicators.",
    [1450, 1850, 2350, 2200, 3100],
  ],
  [
    "Body Parts",
    "Front Mudguard",
    "A replacement front wheel mudguard.",
    [550, 620, 960, 850, 1100],
  ],
  [
    "Engine",
    "Piston Kit",
    "A piston and ring set for an engine rebuild.",
    [950, 1250, 1850, 1950, 2600],
  ],
  [
    "Brakes",
    "Front Brake Pads",
    "A replacement pair of front disc brake pads.",
    [420, 520, 750, 790, 1250],
  ],
  [
    "Electrical",
    "Spark Plug",
    "A single replacement spark plug for routine ignition service.",
    [160, 190, 280, 320, 450],
  ],
  [
    "Suspension",
    "Fork Dust Seals",
    "A pair of dust seals for the front fork tubes.",
    [290, 340, 490, 540, 720],
  ],
  [
    "Filters",
    "Air Filter",
    "A pleated replacement air filter element.",
    [260, 320, 450, 490, 650],
  ],
  [
    "Lubricants",
    "Motorcycle Oil (1 L)",
    "One litre of motorcycle oil. Check the required grade and capacity in your manual.",
    [390, 450, 590, 620, 790],
  ],
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  const rows = parts.flatMap(([category, title, detail, prices], i) =>
    bikes.map(([brand, model, code], j) => {
      const bike = brand + " " + model;
      const sku =
        "DEMO-" + code + "-" + category.toUpperCase().replaceAll(" ", "-");
      return {
        createdAt: new Date(),
        updatedAt: new Date(),
        sku,
        name: bike + " " + title,
        slug: sku.toLowerCase(),
        category,
        brand,
        compatibleBikes: [bike],
        price: prices[j % prices.length],
        stock: 8 + i * 3 + j,
        images: [
          "/parts/" + category.toLowerCase().replaceAll(" ", "-") + ".jpg",
        ],
        description:
          "Sample listing. " +
          detail +
          " Image, fitment, price and availability are illustrative.",
      };
    }),
  );
  await Product.init();
  for (const row of rows) {
    await new Product(row).validate();
  }
  const result = await Product.bulkWrite(
    rows.map((row) => ({
      updateOne: {
        filter: { sku: row.sku },
        update: { $setOnInsert: row },
        upsert: true,
        timestamps: false,
      },
    })),
  );
  console.log(
    "Inserted",
    result.upsertedCount,
    "existing",
    result.matchedCount,
  );
}
seed()
  .catch((error) => {
    console.error(error.name, error.code);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
