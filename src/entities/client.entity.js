const { EntitySchema } = require("typeorm");

const Client = new EntitySchema({
  name: "Client",
  tableName: "clients",
  columns: {
    id: {
      type: Number,
      primary: true,
      generated: true,
    },
    fullName: {
      name: "full_name",
      type: String,
      length: 120,
      nullable: false,
    },
    email: {
      type: String,
      length: 120,
      nullable: false,
      unique: true,
    },
    phone: {
      type: String,
      length: 30,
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
  indices: [
    {
      name: "IDX_clients_email",
      columns: ["email"],
      unique: true,
    },
  ],
  relations: {
    bookings: {
      type: "one-to-many",
      target: "Booking",
      inverseSide: "client",
    },
  },
});

module.exports = { Client };
