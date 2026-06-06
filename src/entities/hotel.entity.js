const { EntitySchema } = require("typeorm");

const Hotel = new EntitySchema({
  name: "Hotel",
  tableName: "hotels",
  columns: {
    id: {
      type: Number,
      primary: true,
      generated: true,
    },
    name: {
      type: String,
      length: 120,
      nullable: false,
    },
    city: {
      type: String,
      length: 80,
      nullable: false,
    },
    address: {
      type: String,
      length: 160,
      nullable: false,
    },
    stars: {
      type: Number,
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
      name: "CHK_hotels_stars_range",
      expression: "stars >= 1 AND stars <= 5",
    },
  ],
  indices: [
    {
      name: "IDX_hotels_city",
      columns: ["city"],
    },
  ],
  relations: {
    rooms: {
      type: "one-to-many",
      target: "Room",
      inverseSide: "hotel",
    },
    services: {
      type: "one-to-many",
      target: "Service",
      inverseSide: "hotel",
    },
  },
});

module.exports = { Hotel };
