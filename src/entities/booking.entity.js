const { EntitySchema } = require("typeorm");

const Booking = new EntitySchema({
  name: "Booking",
  tableName: "bookings",
  columns: {
    id: {
      type: Number,
      primary: true,
      generated: true,
    },
    clientId: {
      name: "client_id",
      type: Number,
      nullable: false,
    },
    roomId: {
      name: "room_id",
      type: Number,
      nullable: false,
    },
    checkIn: {
      name: "check_in",
      type: "date",
      nullable: false,
    },
    checkOut: {
      name: "check_out",
      type: "date",
      nullable: false,
    },
    status: {
      type: String,
      length: 20,
      default: "active",
    },
    totalPrice: {
      name: "total_price",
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
      name: "CHK_bookings_date_range",
      expression: "check_in < check_out",
    },
    {
      name: "CHK_bookings_status",
      expression: "status IN ('active', 'cancelled')",
    },
    {
      name: "CHK_bookings_total_positive",
      expression: "total_price >= 0",
    },
  ],
  indices: [
    {
      name: "IDX_bookings_client",
      columns: ["clientId"],
    },
    {
      name: "IDX_bookings_room_dates",
      columns: ["roomId", "checkIn", "checkOut"],
    },
    {
      name: "IDX_bookings_status",
      columns: ["status"],
    },
  ],
  relations: {
    client: {
      type: "many-to-one",
      target: "Client",
      inverseSide: "bookings",
      joinColumn: {
        name: "client_id",
      },
      onDelete: "CASCADE",
    },
    room: {
      type: "many-to-one",
      target: "Room",
      inverseSide: "bookings",
      joinColumn: {
        name: "room_id",
      },
      onDelete: "CASCADE",
    },
    services: {
      type: "many-to-many",
      target: "Service",
      inverseSide: "bookings",
      joinTable: {
        name: "booking_services",
        joinColumn: {
          name: "booking_id",
          referencedColumnName: "id",
        },
        inverseJoinColumn: {
          name: "service_id",
          referencedColumnName: "id",
        },
      },
    },
  },
});

module.exports = { Booking };
