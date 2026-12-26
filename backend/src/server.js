const mongoose = require("mongoose");
const { MONGODB_URI, PORT } = require("./config");
const app = require("./app");

async function start() {
  await mongoose.connect(MONGODB_URI);
  console.log("Database connected");
  app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
}

start().catch((error) => {
  console.error("Server failed to start:", error.message);
  process.exit(1);
});
