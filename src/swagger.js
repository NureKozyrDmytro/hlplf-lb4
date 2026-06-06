const swaggerUi = require("swagger-ui-express");

function jsonExample(value) {
  return {
    "application/json": {
      example: value,
    },
  };
}

function requestBody(example) {
  return {
    required: true,
    content: jsonExample(example),
  };
}

function ok(description, example) {
  return {
    description,
    content: jsonExample(example),
  };
}

const idParameter = {
  name: "id",
  in: "path",
  required: true,
  schema: {
    type: "integer",
    minimum: 1,
  },
};

const hotelIdParameter = {
  name: "hotelId",
  in: "query",
  schema: {
    type: "integer",
    minimum: 1,
    example: 1,
  },
};

const notFound = {
  description: "Resource not found",
  content: jsonExample({ message: "Resource not found" }),
};

const swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "Hotel Booking API",
    version: "1.0.0",
    description: "REST API for hotel booking laboratory work.",
  },
  servers: [
    {
      url: "http://localhost:3000",
      description: "Local server",
    },
  ],
  tags: [
    { name: "Health" },
    { name: "Hotels" },
    { name: "Rooms" },
    { name: "Clients" },
    { name: "Services" },
    { name: "Bookings" },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Check server status",
        responses: {
          200: ok("Server is running", { status: "ok" }),
        },
      },
    },
    "/api/hotels": {
      get: {
        tags: ["Hotels"],
        summary: "Get all hotels",
        responses: {
          200: ok("List of hotels", [
            {
              id: 1,
              name: "Dnipro Riverside",
              city: "Dnipro",
              address: "Naberezhna Peremohy 12",
              stars: 4,
            },
          ]),
        },
      },
      post: {
        tags: ["Hotels"],
        summary: "Create a hotel",
        requestBody: requestBody({
          name: "Lviv Plaza",
          city: "Lviv",
          address: "Svobody Ave 1",
          stars: 4,
        }),
        responses: {
          201: ok("Created hotel", {
            id: 3,
            name: "Lviv Plaza",
            city: "Lviv",
            address: "Svobody Ave 1",
            stars: 4,
          }),
        },
      },
    },
    "/api/hotels/{id}": {
      get: {
        tags: ["Hotels"],
        summary: "Get hotel by id",
        parameters: [idParameter],
        responses: {
          200: ok("Hotel details", {
            id: 1,
            name: "Dnipro Riverside",
            city: "Dnipro",
            address: "Naberezhna Peremohy 12",
            stars: 4,
          }),
          404: notFound,
        },
      },
      patch: {
        tags: ["Hotels"],
        summary: "Update hotel",
        parameters: [idParameter],
        requestBody: requestBody({
          name: "Lviv Plaza Hotel",
          stars: 5,
        }),
        responses: {
          200: ok("Updated hotel", {
            id: 3,
            name: "Lviv Plaza Hotel",
            city: "Lviv",
            address: "Svobody Ave 1",
            stars: 5,
          }),
          404: notFound,
        },
      },
      delete: {
        tags: ["Hotels"],
        summary: "Delete hotel",
        parameters: [idParameter],
        responses: {
          204: { description: "Hotel deleted" },
          404: notFound,
        },
      },
    },
    "/api/rooms": {
      get: {
        tags: ["Rooms"],
        summary: "Get rooms with optional filters",
        parameters: [
          hotelIdParameter,
          {
            name: "type",
            in: "query",
            schema: { type: "string", example: "standard" },
          },
          {
            name: "capacity",
            in: "query",
            schema: { type: "integer", example: 2 },
          },
          {
            name: "minPrice",
            in: "query",
            schema: { type: "number", example: 1000 },
          },
          {
            name: "maxPrice",
            in: "query",
            schema: { type: "number", example: 2500 },
          },
        ],
        responses: {
          200: ok("List of rooms", [
            {
              id: 1,
              hotelId: 1,
              number: "101",
              type: "standard",
              capacity: 2,
              pricePerNight: 1200,
              status: "active",
            },
          ]),
        },
      },
      post: {
        tags: ["Rooms"],
        summary: "Create a room",
        requestBody: requestBody({
          hotelId: 1,
          number: "202",
          type: "standard",
          capacity: 2,
          pricePerNight: 1500,
          status: "active",
        }),
        responses: {
          201: ok("Created room", {
            id: 4,
            hotelId: 1,
            number: "202",
            type: "standard",
            capacity: 2,
            pricePerNight: 1500,
            status: "active",
          }),
        },
      },
    },
    "/api/rooms/available": {
      get: {
        tags: ["Rooms"],
        summary: "Get available rooms for selected dates",
        parameters: [
          hotelIdParameter,
          {
            name: "checkIn",
            in: "query",
            required: true,
            schema: { type: "string", format: "date", example: "2026-07-14" },
          },
          {
            name: "checkOut",
            in: "query",
            required: true,
            schema: { type: "string", format: "date", example: "2026-07-16" },
          },
          {
            name: "capacity",
            in: "query",
            schema: { type: "integer", example: 2 },
          },
          {
            name: "type",
            in: "query",
            schema: { type: "string", example: "standard" },
          },
        ],
        responses: {
          200: ok("Available rooms", [
            {
              id: 2,
              hotelId: 1,
              number: "204",
              type: "suite",
              capacity: 3,
              pricePerNight: 2200,
              status: "active",
            },
          ]),
        },
      },
    },
    "/api/rooms/{id}": {
      get: {
        tags: ["Rooms"],
        summary: "Get room by id",
        parameters: [idParameter],
        responses: {
          200: ok("Room details", {
            id: 1,
            hotelId: 1,
            number: "101",
            type: "standard",
            capacity: 2,
            pricePerNight: 1200,
            status: "active",
          }),
          404: notFound,
        },
      },
      patch: {
        tags: ["Rooms"],
        summary: "Update room",
        parameters: [idParameter],
        requestBody: requestBody({
          pricePerNight: 1700,
          status: "active",
        }),
        responses: {
          200: ok("Updated room", {
            id: 4,
            hotelId: 1,
            number: "202",
            type: "standard",
            capacity: 2,
            pricePerNight: 1700,
            status: "active",
          }),
          404: notFound,
        },
      },
      delete: {
        tags: ["Rooms"],
        summary: "Delete room",
        parameters: [idParameter],
        responses: {
          204: { description: "Room deleted" },
          404: notFound,
        },
      },
    },
    "/api/clients": {
      get: {
        tags: ["Clients"],
        summary: "Get all clients",
        responses: {
          200: ok("List of clients", [
            {
              id: 1,
              fullName: "Ivan Petrenko",
              email: "ivan.petrenko@example.com",
              phone: "+380501112233",
            },
          ]),
        },
      },
      post: {
        tags: ["Clients"],
        summary: "Create a client",
        requestBody: requestBody({
          fullName: "Maria Bondar",
          email: "maria.bondar@example.com",
          phone: "+380661234567",
        }),
        responses: {
          201: ok("Created client", {
            id: 3,
            fullName: "Maria Bondar",
            email: "maria.bondar@example.com",
            phone: "+380661234567",
          }),
        },
      },
    },
    "/api/clients/{id}": {
      get: {
        tags: ["Clients"],
        summary: "Get client by id",
        parameters: [idParameter],
        responses: {
          200: ok("Client details", {
            id: 1,
            fullName: "Ivan Petrenko",
            email: "ivan.petrenko@example.com",
            phone: "+380501112233",
          }),
          404: notFound,
        },
      },
      patch: {
        tags: ["Clients"],
        summary: "Update client",
        parameters: [idParameter],
        requestBody: requestBody({
          phone: "+380661112233",
        }),
        responses: {
          200: ok("Updated client", {
            id: 3,
            fullName: "Maria Bondar",
            email: "maria.bondar@example.com",
            phone: "+380661112233",
          }),
          404: notFound,
        },
      },
      delete: {
        tags: ["Clients"],
        summary: "Delete client",
        parameters: [idParameter],
        responses: {
          204: { description: "Client deleted" },
          404: notFound,
        },
      },
    },
    "/api/services": {
      get: {
        tags: ["Services"],
        summary: "Get hotel services",
        parameters: [hotelIdParameter],
        responses: {
          200: ok("List of services", [
            {
              id: 1,
              hotelId: 1,
              name: "Breakfast",
              description: "Breakfast for one guest",
              price: 250,
            },
          ]),
        },
      },
      post: {
        tags: ["Services"],
        summary: "Create a service",
        requestBody: requestBody({
          hotelId: 1,
          name: "Parking",
          description: "Daily parking place",
          price: 200,
        }),
        responses: {
          201: ok("Created service", {
            id: 4,
            hotelId: 1,
            name: "Parking",
            description: "Daily parking place",
            price: 200,
          }),
        },
      },
    },
    "/api/services/{id}": {
      get: {
        tags: ["Services"],
        summary: "Get service by id",
        parameters: [idParameter],
        responses: {
          200: ok("Service details", {
            id: 1,
            hotelId: 1,
            name: "Breakfast",
            description: "Breakfast for one guest",
            price: 250,
          }),
          404: notFound,
        },
      },
      patch: {
        tags: ["Services"],
        summary: "Update service",
        parameters: [idParameter],
        requestBody: requestBody({
          price: 300,
        }),
        responses: {
          200: ok("Updated service", {
            id: 4,
            hotelId: 1,
            name: "Parking",
            description: "Daily parking place",
            price: 300,
          }),
          404: notFound,
        },
      },
      delete: {
        tags: ["Services"],
        summary: "Delete service",
        parameters: [idParameter],
        responses: {
          204: { description: "Service deleted" },
          404: notFound,
        },
      },
    },
    "/api/bookings": {
      get: {
        tags: ["Bookings"],
        summary: "Get all bookings",
        responses: {
          200: ok("List of bookings", [
            {
              id: 1,
              clientId: 1,
              roomId: 1,
              checkIn: "2026-07-10",
              checkOut: "2026-07-13",
              status: "active",
              totalPrice: 3850,
            },
          ]),
        },
      },
      post: {
        tags: ["Bookings"],
        summary: "Create a booking",
        requestBody: requestBody({
          clientId: 1,
          roomId: 2,
          checkIn: "2026-07-14",
          checkOut: "2026-07-16",
          serviceIds: [1, 2],
        }),
        responses: {
          201: ok("Created booking", {
            id: 2,
            clientId: 1,
            roomId: 2,
            checkIn: "2026-07-14",
            checkOut: "2026-07-16",
            status: "active",
            totalPrice: 4650,
          }),
          409: {
            description: "Room is already booked for selected dates",
            content: jsonExample({ message: "Room is already booked for these dates" }),
          },
        },
      },
    },
    "/api/bookings/{id}": {
      get: {
        tags: ["Bookings"],
        summary: "Get booking by id",
        parameters: [idParameter],
        responses: {
          200: ok("Booking details", {
            id: 1,
            clientId: 1,
            roomId: 1,
            checkIn: "2026-07-10",
            checkOut: "2026-07-13",
            status: "active",
            totalPrice: 3850,
          }),
          404: notFound,
        },
      },
      delete: {
        tags: ["Bookings"],
        summary: "Delete booking",
        parameters: [idParameter],
        responses: {
          204: { description: "Booking deleted" },
          404: notFound,
        },
      },
    },
  },
};

function setupSwagger(app) {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  app.get("/api-docs.json", (req, res) => {
    res.json(swaggerDocument);
  });
}

module.exports = { setupSwagger, swaggerDocument };
