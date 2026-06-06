const { EntitySchema } = require("typeorm");

const Service = new EntitySchema({
  name: "Service",
  tableName: "services",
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
    name: {
      type: String,
      length: 100,
      nullable: false,
    },
    description: {
      type: String,
      length: 255,
      nullable: true,
    },
    price: {
      type: "real",
      nullable: false,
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
      name: "CHK_services_price_positive",
      expression: "price >= 0",
    },
  ],
  indices: [
    {
      name: "IDX_services_hotel",
      columns: ["hotelId"],
    },
  ],
  relations: {
    hotel: {
      type: "many-to-one",
      target: "Hotel",
      inverseSide: "services",
      joinColumn: {
        name: "hotel_id",
      },
      onDelete: "CASCADE",
    },
    bookings: {
      type: "many-to-many",
      target: "Booking",
      inverseSide: "services",
    },
  },
});

module.exports = { Service };
