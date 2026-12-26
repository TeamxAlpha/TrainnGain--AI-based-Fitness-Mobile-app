const { ZodError } = require("zod");

const notFound = (req, res) => res.status(404).json({ success: false, message: "Not found" });

// Express recognises error handlers by their four arguments.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const errorHandler = (error, req, res, next) => {
  if (error instanceof ZodError) {
    return res.status(400).json({ success: false, message: error.issues[0].message });
  }
  if (error.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid ID" });
  }
  // Errors from express.json(), such as malformed JSON or an oversized body
  if (error.expose && error.status < 500) {
    return res.status(error.status).json({ success: false, message: "Invalid request body" });
  }
  console.error(error);
  res.status(500).json({ success: false, message: "Internal server error" });
};

module.exports = { notFound, errorHandler };
