// Run once on a database created before this version. It removes the old index
// that stopped two users from adding the same exercise. No documents change.
const mongoose = require("mongoose");
const { MONGODB_URI } = require("../src/config");
const CustomPlan = require("../src/models/CustomPlan");

const OLD_INDEX = "exercise.id_1";

async function migrate() {
  await mongoose.connect(MONGODB_URI);
  await CustomPlan.init(); // creates the collection and the new index if needed
  const indexes = await CustomPlan.collection.indexes();
  if (indexes.some((index) => index.name === OLD_INDEX)) {
    await CustomPlan.collection.dropIndex(OLD_INDEX);
    console.log("Old index removed.");
  } else {
    console.log("Nothing to do: the old index is not there.");
  }
}

migrate()
  .catch((error) => {
    console.error("Migration failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
