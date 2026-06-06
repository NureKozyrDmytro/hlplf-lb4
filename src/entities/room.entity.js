const { EntitySchema } = require("typeorm");

const Room = new EntitySchema({
  name: "Room",
  tableName: "rooms",
  columns: {
    id: {
      type: Number,
      primary: true,
      generated: true,
    },
    hotelId: {
      name: "hotel_id",
      type: Number,
      nullable: false,
    },
    number: {
      type: String,
      length: 20,
      nullable: false,
    },
    type: {
      type: String,
      length: 60,
      nullable: false,
    },
    capacity: {
      type: Number,
      nullable: false,
    },
    pricePerNight: {
      name: "price_per_night",
      type: "real",
      nullable: false,
    },
    status: {
      type: String,
      length: 20,
      default: "active",
    },
    createdAt: {
      name: "created_at",
      type: "datetime",
      createDate: true,
    },
    updatedAt: {
      name: "updated_at",
      type: "datetime",
      updateDate: true,
    },
  },
  checks: [
    {
      name: "CHK_rooms_capacity_positive",
      expression: "capacity > 0",
    },
    {
      name: "CHK_rooms_price_positive",
      expression: "price_per_night >= 0",
    },
    {
      name: "CHK_rooms_status",
      expression: "status IN ('active', 'maintenance')",
    },
  ],
  uniques: [
    {
      name: "UQ_rooms_hotel_number",
      columns: ["hotelId", "number"],
    },
  ],
  indices: [
    {
      name: "IDX_rooms_hotel",
      columns: ["hotelId"],
    },
    {
      name: "IDX_rooms_type",
      columns: ["type"],
    },
    {
      name: "IDX_rooms_price",
      columns: ["pricePerNight"],
    },
  ],
  relations: {
    hotel: {
      type: "many-to-one",
      target: "Hotel",
      inverseSide: "rooms",
      joinColumn: {
        name: "hotel_id",
      },
      onDelete: "CASCADE",
    },
    bookings: {
      type: "one-to-many",
      target: "Booking",
      inverseSide: "room",
    },
  },
});

module.exports = { Room };
