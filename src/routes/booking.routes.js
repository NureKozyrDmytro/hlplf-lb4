const router = require("express").Router();
const { AppDataSource } = require("../data-source");
const {
  createBooking,
  deleteBooking,
} = require("../services/booking.service");
const { HttpError } = require("../utils/http-error");
const { asyncRoute } = require("../utils/route");
const { numberValue } = require("../utils/validators");

function bookingRepository() {
  return AppDataSource.getRepository("Booking");
}

router.get(
  "/",
  asyncRoute(async (req, res) => {
    const bookings = await bookingRepository().find({
      relations: {
        client: true,
        room: {
          hotel: true,
        },
        services: true,
      },
      order: {
        id: "ASC",
      },
    });

    res.json(bookings);
  }),
);

router.get(
  "/:id",
  asyncRoute(async (req, res) => {
    const id = numberValue(req.params.id, "id", { integer: true, min: 1 });
    const booking = await bookingRepository().findOne({
      where: { id },
      relations: {
        client: true,
        room: {
          hotel: true,
        },
        services: true,
      },
    });

    if (!booking) {
      throw new HttpError(404, "Booking not found");
    }

    res.json(booking);
  }),
);

router.post(
  "/",
  asyncRoute(async (req, res) => {
    const booking = await createBooking(req.body);
    res.status(201).json(booking);
  }),
);

router.delete(
  "/:id",
  asyncRoute(async (req, res) => {
    await deleteBooking(req.params.id);
    res.status(204).send();
  }),
);

module.exports = router;
