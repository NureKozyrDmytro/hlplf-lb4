const router = require("express").Router();
const { AppDataSource } = require("../data-source");
const { HttpError } = require("../utils/http-error");
const { asyncRoute } = require("../utils/route");
const { numberValue, requiredString } = require("../utils/validators");

function hotelRepository() {
  return AppDataSource.getRepository("Hotel");
}

router.get(
  "/",
  asyncRoute(async (req, res) => {
    const hotels = await hotelRepository().find({
      relations: {
        rooms: true,
        services: true,
      },
      order: {
        id: "ASC",
      },
    });

    res.json(hotels);
  }),
);

router.get(
  "/:id",
  asyncRoute(async (req, res) => {
    const id = numberValue(req.params.id, "id", { integer: true, min: 1 });
    const hotel = await hotelRepository().findOne({
      where: { id },
      relations: {
        rooms: true,
        services: true,
      },
    });

    if (!hotel) {
      throw new HttpError(404, "Hotel not found");
    }

    res.json(hotel);
  }),
);

router.post(
  "/",
  asyncRoute(async (req, res) => {
    const hotel = hotelRepository().create({
      name: requiredString(req.body.name, "name"),
      city: requiredString(req.body.city, "city"),
      address: requiredString(req.body.address, "address"),
      stars: numberValue(req.body.stars, "stars", {
        integer: true,
        min: 1,
        max: 5,
      }),
    });

    res.status(201).json(await hotelRepository().save(hotel));
  }),
);

router.patch(
  "/:id",
  asyncRoute(async (req, res) => {
    const id = numberValue(req.params.id, "id", { integer: true, min: 1 });
    const repository = hotelRepository();
    const hotel = await repository.findOneBy({ id });

    if (!hotel) {
      throw new HttpError(404, "Hotel not found");
    }

    if (req.body.name !== undefined) {
      hotel.name = requiredString(req.body.name, "name");
    }
    if (req.body.city !== undefined) {
      hotel.city = requiredString(req.body.city, "city");
    }
    if (req.body.address !== undefined) {
      hotel.address = requiredString(req.body.address, "address");
    }
    if (req.body.stars !== undefined) {
      hotel.stars = numberValue(req.body.stars, "stars", {
        integer: true,
        min: 1,
        max: 5,
      });
    }

    res.json(await repository.save(hotel));
  }),
);

router.delete(
  "/:id",
  asyncRoute(async (req, res) => {
    const id = numberValue(req.params.id, "id", { integer: true, min: 1 });
    const result = await hotelRepository().delete(id);

    if (!result.affected) {
      throw new HttpError(404, "Hotel not found");
    }

    res.status(204).send();
  }),
);

module.exports = router;
