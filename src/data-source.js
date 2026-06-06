require("reflect-metadata");

const fs = require("fs");
const path = require("path");
const { DataSource } = require("typeorm");
const { Hotel } = require("./entities/hotel.entity");
const { Room } = require("./entities/room.entity");
const { Client } = require("./entities/client.entity");
const { Booking } = require("./entities/booking.entity");
const { Service } = require("./entities/service.entity");

const databasePath = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(__dirname, "..", "data", "database.sqlite");

fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const AppDataSource = new DataSource({
  type: "sqlite",
  database: databasePath,
  synchronize: process.env.TYPEORM_SYNC !== "false",
  logging: false,
  entities: [Hotel, Room, Client, Booking, Service],
});

module.exports = { AppDataSource };
