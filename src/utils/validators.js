const { HttpError } = require("./http-error");

function requiredString(value, field) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new HttpError(400, `${field} is required`);
  }

  return value.trim();
}

function optionalString(value) {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  return String(value).trim();
}

function numberValue(value, field, options = {}) {
  const required = options.required !== false;

  if (value === undefined || value === null || value === "") {
    if (required) {
      throw new HttpError(400, `${field} is required`);
    }
    return undefined;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new HttpError(400, `${field} must be a number`);
  }

  if (options.integer && !Number.isInteger(parsed)) {
    throw new HttpError(400, `${field} must be an integer`);
  }

  if (options.min !== undefined && parsed < options.min) {
    throw new HttpError(400, `${field} must be at least ${options.min}`);
  }

  if (options.max !== undefined && parsed > options.max) {
    throw new HttpError(400, `${field} must be at most ${options.max}`);
  }

  return parsed;
}

function dateValue(value, field) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new HttpError(400, `${field} must use YYYY-MM-DD format`);
  }

  const parts = value.split("-").map(Number);
  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));

  if (
    date.getUTCFullYear() !== parts[0] ||
    date.getUTCMonth() !== parts[1] - 1 ||
    date.getUTCDate() !== parts[2]
  ) {
    throw new HttpError(400, `${field} is not a valid date`);
  }

  return value;
}

module.exports = {
  dateValue,
  numberValue,
  optionalString,
  requiredString,
};
