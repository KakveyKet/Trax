const express = require("express");
const router = express.Router();
const bookingController = require("../controller/bookingController");

// Route to create a new gym booking
// POST /api/bookings
router.post("/bookings", bookingController.createBooking);

router.patch("/gym_bookings/:id", bookingController.updateBookingStatus);

module.exports = router;
