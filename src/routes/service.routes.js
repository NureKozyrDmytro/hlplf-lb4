const router = require("express").Router();
const { AppDataSource } = require("../data-source");
const { HttpError } = require("../utils/http-error");
const { asyncRoute } = require("../utils/route");
const { numberValue, optionalString, requiredString } = require("../utils/validators");

function serviceRepository() {
  return AppDataSource.getRepository("Service");
}

router.get(
  "/",
  asyncRoute(async (req, res) => {
    const query = serviceRepository()
      .createQueryBuilder("service")
      .leftJoinAndSelect("service.hotel", "hotel")
      .orderBy("service.id", "ASC");

    const hotelId = numberValue(req.query.hotelId, "hotelId", {
      integer: true,
      min: 1,
      required: false,
    });

    if (hotelId !== undefined) {
      query.andWhere("service.hotelId = :hotelId", { hotelId });
    }

    res.json(await query.getMany());
  }),
);

router.get(
  "/:id",
  asyncRoute(async (req, res) => {
    const id = numberValue(req.params.id, "id", { integer: true, min: 1 });
    const service = await serviceRepository().findOne({
      where: { id },
      relations: {
        hotel: true,
      },
    });

    if (!service) {
      throw new HttpError(404, "Service not found");
    }

    res.json(service);
  }),
);

router.post(
  "/",
  asyncRoute(async (req, res) => {
    const service = serviceRepository().create({
      hotelId: numberValue(req.body.hotelId, "hotelId", {
        integer: true,
        min: 1,
      }),
      name: requiredString(req.body.name, "name"),
      description: optionalString(req.body.description),
      price: numberValue(req.body.price, "price", {
        min: 0,
      }),
    });

    res.status(201).json(await serviceRepository().save(service));
  }),
);

router.patch(
  "/:id",
  asyncRoute(async (req, res) => {
    const id = numberValue(req.params.id, "id", { integer: true, min: 1 });
    const repository = serviceRepository();
    const service = await repository.findOneBy({ id });

    if (!service) {
      throw new HttpError(404, "Service not found");
    }

    if (req.body.hotelId !== undefined) {
      service.hotelId = numberValue(req.body.hotelId, "hotelId", {
        integer: true,
        min: 1,
      });
    }
    if (req.body.name !== undefined) {
      service.name = requiredString(req.body.name, "name");
    }
    if (req.body.description !== undefined) {
      service.description = optionalString(req.body.description);
    }
    if (req.body.price !== undefined) {
      service.price = numberValue(req.body.price, "price", {
        min: 0,
      });
    }

    res.json(await repository.save(service));
  }),
);

router.delete(
  "/:id",
  asyncRoute(async (req, res) => {
    const id = numberValue(req.params.id, "id", { integer: true, min: 1 });
    const result = await serviceRepository().delete(id);

    if (!result.affected) {
      throw new HttpError(404, "Service not found");
    }

    res.status(204).send();
  }),
);

module.exports = router;
