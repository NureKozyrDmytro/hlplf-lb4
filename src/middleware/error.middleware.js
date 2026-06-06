function errorMiddleware(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error.code === "SQLITE_CONSTRAINT") {
    return res.status(409).json({ message: error.message });
  }

  const status = error.status || 500;
  const payload = {
    message: status === 500 ? "Internal server error" : error.message,
  };

  if (process.env.NODE_ENV !== "production" && status === 500) {
    payload.details = error.message;
  }

  return res.status(status).json(payload);
}

module.exports = { errorMiddleware };
