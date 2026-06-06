const router = require("express").Router();
const { AppDataSource } = require("../data-source");
const { HttpError } = require("../utils/http-error");
const { asyncRoute } = require("../utils/route");
const { numberValue, requiredString } = require("../utils/validators");

function clientRepository() {
  return AppDataSource.getRepository("Client");
}

router.get(
  "/",
  asyncRoute(async (req, res) => {
    const clients = await clientRepository().find({
      order: {
        id: "ASC",
      },
    });

    res.json(clients);
  }),
);

router.get(
  "/:id",
  asyncRoute(async (req, res) => {
    const id = numberValue(req.params.id, "id", { integer: true, min: 1 });
    const client = await clientRepository().findOne({
      where: { id },
      relations: {
        bookings: true,
      },
    });

    if (!client) {
      throw new HttpError(404, "Client not found");
    }

    res.json(client);
  }),
);

router.post(
  "/",
  asyncRoute(async (req, res) => {
    const client = clientRepository().create({
      fullName: requiredString(req.body.fullName, "fullName"),
      email: requiredString(req.body.email, "email").toLowerCase(),
      phone: requiredString(req.body.phone, "phone"),
    });

    res.status(201).json(await clientRepository().save(client));
  }),
);

router.patch(
  "/:id",
  asyncRoute(async (req, res) => {
    const id = numberValue(req.params.id, "id", { integer: true, min: 1 });
    const repository = clientRepository();
    const client = await repository.findOneBy({ id });

    if (!client) {
      throw new HttpError(404, "Client not found");
    }

    if (req.body.fullName !== undefined) {
      client.fullName = requiredString(req.body.fullName, "fullName");
    }
    if (req.body.email !== undefined) {
      client.email = requiredString(req.body.email, "email").toLowerCase();
    }
    if (req.body.phone !== undefined) {
      client.phone = requiredString(req.body.phone, "phone");
    }

    res.json(await repository.save(client));
  }),
);

router.delete(
  "/:id",
  asyncRoute(async (req, res) => {
    const id = numberValue(req.params.id, "id", { integer: true, min: 1 });
    const result = await clientRepository().delete(id);

    if (!result.affected) {
      throw new HttpError(404, "Client not found");
    }

    res.status(204).send();
  }),
);

module.exports = router;
