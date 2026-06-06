const router = require("express").Router();
const { AppDataSource } = require("../data-source");
const { getAvailableRooms } = require("../services/booking.service");
const { HttpError } = require("../utils/http-error");
const { asyncRoute } = require("../utils/route");
const { numberValue, optionalString, requiredString } = require("../utils/validators");

function roomRepository() {
  return AppDataSource.getRepository("Room");
}

router.get(
  "/available",
  asyncRoute(async (req, res) => {
    const rooms = await getAvailableRooms({
      hotelId: req.query.hotelId,
      checkIn: req.query.checkIn,
      checkOut: req.query.checkOut,
      capacity: req.query.capacity,
      type: req.query.type,
    });

    res.json(rooms);
  }),
);

router.get(
  "/",
  asyncRoute(async (req, res) => {
    const query = roomRepository()
      .createQueryBuilder("room")
      .leftJoinAndSelect("room.hotel", "hotel")
      .orderBy("room.id", "ASC");

    const hotelId = numberValue(req.query.hotelId, "hotelId", {
      integer: true,
      min: 1,
      required: false,
    });
    const minPrice = numberValue(req.query.minPrice, "minPrice", {
      min: 0,
      required: false,
    });
    const maxPrice = numberValue(req.query.maxPrice, "maxPrice", {
      min: 0,
      required: false,
    });
    const capacity = numberValue(req.query.capacity, "capacity", {
      integer: true,
      min: 1,
      required: false,
    });

    if (hotelId !== undefined) {
      query.andWhere("room.hotelId = :hotelId", { hotelId });
    }
    if (req.query.type) {
      query.andWhere("LOWER(room.type) = LOWER(:type)", { type: req.query.type });
    }
    if (minPrice !== undefined) {
      query.andWhere("room.pricePerNight >= :minPrice", { minPrice });
    }
    if (maxPrice !== undefined) {
      query.andWhere("room.pricePerNight <= :maxPrice", { maxPrice });
    }
    if (capacity !== undefined) {
      query.andWhere("room.capacity >= :capacity", { capacity });
    }

    res.json(await query.getMany());
  }),
);

router.get(
  "/:id",
  asyncRoute(async (req, res) => {
    const id = numberValue(req.params.id, "id", { integer: true, min: 1 });
    const room = await roomRepository().findOne({
      where: { id },
      relations: {
        hotel: true,
        bookings: true,
      },
    });

    if (!room) {
      throw new HttpError(404, "Room not found");
    }

    res.json(room);
  }),
);

router.post(
  "/",
  asyncRoute(async (req, res) => {
    const room = roomRepository().create({
      hotelId: numberValue(req.body.hotelId, "hotelId", {
        integer: true,
        min: 1,
      }),
      number: requiredString(req.body.number, "number"),
      type: requiredString(req.body.type, "type"),
      capacity: numberValue(req.body.capacity, "capacity", {
        integer: true,
        min: 1,
      }),
      pricePerNight: numberValue(req.body.pricePerNight, "pricePerNight", {
        min: 0,
      }),
      status: optionalString(req.body.status) || "active",
    });

    res.status(201).json(await roomRepository().save(room));
  }),
);

router.patch(
  "/:id",
  asyncRoute(async (req, res) => {
    const id = numberValue(req.params.id, "id", { integer: true, min: 1 });
    const repository = roomRepository();
    const room = await repository.findOneBy({ id });

    if (!room) {
      throw new HttpError(404, "Room not found");
    }

    if (req.body.hotelId !== undefined) {
      room.hotelId = numberValue(req.body.hotelId, "hotelId", {
        integer: true,
        min: 1,
      });
    }
    if (req.body.number !== undefined) {
      room.number = requiredString(req.body.number, "number");
    }
    if (req.body.type !== undefined) {
      room.type = requiredString(req.body.type, "type");
    }
    if (req.body.capacity !== undefined) {
      room.capacity = numberValue(req.body.capacity, "capacity", {
        integer: true,
        min: 1,
      });
    }
    if (req.body.pricePerNight !== undefined) {
      room.pricePerNight = numberValue(req.body.pricePerNight, "pricePerNight", {
        min: 0,
      });
    }
    if (req.body.status !== undefined) {
      room.status = requiredString(req.body.status, "status");
    }

    res.json(await repository.save(room));
  }),
);

router.delete(
  "/:id",
  asyncRoute(async (req, res) => {
    const id = numberValue(req.params.id, "id", { integer: true, min: 1 });
    const result = await roomRepository().delete(id);

    if (!result.affected) {
      throw new HttpError(404, "Room not found");
    }

    res.status(204).send();
  }),
);

module.exports = router;
