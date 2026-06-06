require("dotenv").config();

const { app } = require("./app");
const { AppDataSource } = require("./data-source");

const port = Number(process.env.PORT || 3000);

AppDataSource.initialize()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server started on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Database connection failed");
    console.error(error);
    process.exit(1);
  });
