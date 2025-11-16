const express = require("express");
const dynamicCrudController = require("../controller/DynamicController");
const router = express.Router();

// Define collections to handle
const collections = ["users", "gym_slots", "holidays", "gym_bookings"];

collections.forEach((collection) => {
  const controller = dynamicCrudController(collection);
  if (controller) {
    router.post(`/${collection}`, controller.create);
    router.get(`/${collection}`, controller.getAll);
    router.patch(`/${collection}/:id`, controller.update);
    router.delete(`/${collection}/:id`, controller.delete);
  }
});

module.exports = router;
