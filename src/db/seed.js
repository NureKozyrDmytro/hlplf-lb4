require("dotenv").config();

const { AppDataSource } = require("../data-source");
const { createBooking } = require("../services/booking.service");

async function seed() {
  await AppDataSource.initialize();
  await AppDataSource.dropDatabase();
  await AppDataSource.synchronize();

  const hotelRepository = AppDataSource.getRepository("Hotel");
  const roomRepository = AppDataSource.getRepository("Room");
  const clientRepository = AppDataSource.getRepository("Client");
  const serviceRepository = AppDataSource.getRepository("Service");

  const hotels = await hotelRepository.save([
    {
      name: "Dnipro Riverside",
      city: "Dnipro",
      address: "Naberezhna Peremohy 12",
      stars: 4,
    },
    {
      name: "Kyiv Center Hotel",
      city: "Kyiv",
      address: "Khreshchatyk 18",
      stars: 5,
    },
  ]);

  const rooms = await roomRepository.save([
    {
      hotelId: hotels[0].id,
      number: "101",
      type: "standard",
      capacity: 2,
      pricePerNight: 1200,
    },
    {
      hotelId: hotels[0].id,
      number: "204",
      type: "suite",
      capacity: 3,
      pricePerNight: 2200,
    },
    {
      hotelId: hotels[1].id,
      number: "305",
      type: "standard",
      capacity: 2,
      pricePerNight: 1800,
    },
  ]);

  const clients = await clientRepository.save([
    {
      fullName: "Ivan Petrenko",
      email: "ivan.petrenko@example.com",
      phone: "+380501112233",
    },
    {
      fullName: "Olena Kovalenko",
      email: "olena.kovalenko@example.com",
      phone: "+380671234567",
    },
  ]);

  const services = await serviceRepository.save([
    {
      hotelId: hotels[0].id,
      name: "Breakfast",
      description: "Breakfast for one guest",
      price: 250,
    },
    {
      hotelId: hotels[0].id,
      name: "Airport transfer",
      description: "One-way transfer",
      price: 600,
    },
    {
      hotelId: hotels[1].id,
      name: "Spa access",
      description: "Daily spa zone access",
      price: 900,
    },
  ]);

  await createBooking({
    clientId: clients[0].id,
    roomId: rooms[0].id,
    checkIn: "2026-07-10",
    checkOut: "2026-07-13",
    serviceIds: [services[0].id],
  });

  console.log("Demo database was created");
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  });
