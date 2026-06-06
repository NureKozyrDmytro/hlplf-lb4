const { In } = require("typeorm");
const { AppDataSource } = require("../data-source");
const { HttpError } = require("../utils/http-error");
const { dateValue, numberValue } = require("../utils/validators");

function dayNumber(value) {
  const parts = value.split("-").map(Number);
  return Date.UTC(parts[0], parts[1] - 1, parts[2]) / 86400000;
}

function nightsBetween(checkIn, checkOut) {
  return dayNumber(checkOut) - dayNumber(checkIn);
}

function parseBookingDates(input) {
  const checkIn = dateValue(input.checkIn, "checkIn");
  const checkOut = dateValue(input.checkOut, "checkOut");

  if (checkIn >= checkOut) {
    throw new HttpError(400, "checkOut must be later than checkIn");
  }

  return { checkIn, checkOut };
}

async function getAvailableRooms(filters) {
  const { checkIn, checkOut } = parseBookingDates(filters);
  const hotelId = numberValue(filters.hotelId, "hotelId", {
    integer: true,
    min: 1,
    required: false,
  });
  const capacity = numberValue(filters.capacity, "capacity", {
    integer: true,
    min: 1,
    required: false,
  });

  const roomRepository = AppDataSource.getRepository("Room");
  const query = roomRepository
    .createQueryBuilder("room")
    .leftJoinAndSelect("room.hotel", "hotel")
    .leftJoin(
      "room.bookings",
      "booking",
      "booking.status = :activeStatus AND booking.checkIn < :checkOut AND booking.checkOut > :checkIn",
      {
        activeStatus: "active",
        checkIn,
        checkOut,
      },
    )
    .where("room.status = :roomStatus", { roomStatus: "active" })
    .andWhere("booking.id IS NULL");

  if (hotelId !== undefined) {
    query.andWhere("room.hotelId = :hotelId", { hotelId });
  }

  if (capacity !== undefined) {
    query.andWhere("room.capacity >= :capacity", { capacity });
  }

  if (filters.type) {
    query.andWhere("LOWER(room.type) = LOWER(:type)", { type: filters.type });
  }

  return query.orderBy("room.pricePerNight", "ASC").getMany();
}

async function createBooking(input) {
  const roomId = numberValue(input.roomId, "roomId", {
    integer: true,
    min: 1,
  });
  const clientId = numberValue(input.clientId, "clientId", {
    integer: true,
    min: 1,
  });
  const { checkIn, checkOut } = parseBookingDates(input);
  const serviceIds = Array.isArray(input.serviceIds)
    ? [...new Set(input.serviceIds.map((id) => numberValue(id, "serviceId", {
        integer: true,
        min: 1,
      })))]
    : [];

  return AppDataSource.manager.transaction(async (manager) => {
    const roomRepository = manager.getRepository("Room");
    const clientRepository = manager.getRepository("Client");
    const serviceRepository = manager.getRepository("Service");
    const bookingRepository = manager.getRepository("Booking");

    const [room, client] = await Promise.all([
      roomRepository.findOne({
        where: { id: roomId },
        relations: { hotel: true },
      }),
      clientRepository.findOneBy({ id: clientId }),
    ]);

    if (!room) {
      throw new HttpError(404, "Room not found");
    }

    if (room.status !== "active") {
      throw new HttpError(409, "Room is not available for booking");
    }

    if (!client) {
      throw new HttpError(404, "Client not found");
    }

    const overlap = await bookingRepository
      .createQueryBuilder("booking")
      .where("booking.roomId = :roomId", { roomId })
      .andWhere("booking.status = :status", { status: "active" })
      .andWhere("booking.checkIn < :checkOut AND booking.checkOut > :checkIn", {
        checkIn,
        checkOut,
      })
      .getOne();

    if (overlap) {
      throw new HttpError(409, "Room is already booked for these dates");
    }

    const services = serviceIds.length
      ? await serviceRepository.findBy({ id: In(serviceIds) })
      : [];

    if (services.length !== serviceIds.length) {
      throw new HttpError(404, "One of the services was not found");
    }

    const invalidService = services.find((service) => service.hotelId !== room.hotelId);
    if (invalidService) {
      throw new HttpError(400, "Selected services must belong to the same hotel as the room");
    }

    const nights = nightsBetween(checkIn, checkOut);
    const servicesTotal = services.reduce((sum, service) => sum + Number(service.price), 0);
    const totalPrice = Number((nights * Number(room.pricePerNight) + servicesTotal).toFixed(2));

    const booking = bookingRepository.create({
      clientId,
      roomId,
      checkIn,
      checkOut,
      status: "active",
      totalPrice,
      services,
    });

    const saved = await bookingRepository.save(booking);

    return bookingRepository.findOne({
      where: { id: saved.id },
      relations: {
        client: true,
        room: {
          hotel: true,
        },
        services: true,
      },
    });
  });
}

async function deleteBooking(id) {
  const bookingId = numberValue(id, "id", {
    integer: true,
    min: 1,
  });
  const bookingRepository = AppDataSource.getRepository("Booking");
  const result = await bookingRepository.delete(bookingId);

  if (!result.affected) {
    throw new HttpError(404, "Booking not found");
  }
}

module.exports = {
  createBooking,
  deleteBooking,
  getAvailableRooms,
};
