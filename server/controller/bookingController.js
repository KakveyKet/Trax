const GymBooking = require("../Models/GymBookingModal.js");
const { sendTelegramNotification } = require("../config/telegram.js"); // import bot function

exports.createBooking = async (req, res) => {
  try {
    const newBooking = new GymBooking(req.body);
    await newBooking.save();

    // Send initial notification
    const initialMessage = `✅ *Booking Received!*\n\nRequest: *${
      newBooking.requestFor
    }*\nDate: ${newBooking.date.toDateString()}\nTime: ${
      newBooking.timeStart
    } - ${newBooking.timeEnd}\nStatus: *${newBooking.status}*`;

    await sendTelegramNotification(newBooking.telegramChatId, initialMessage);

    res.status(201).json(newBooking);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["CONFIRMED", "CANCELLED"].includes(status)) {
      return res.status(400).json({ message: "Invalid status." });
    }

    const updatedBooking = await GymBooking.findByIdAndUpdate(
      id,
      { status, isConflict: status === "CANCELLED" },
      { new: true }
    );

    if (!updatedBooking)
      return res.status(404).json({ message: "Booking not found" });

    let message = "";

    if (status === "CONFIRMED") {
      message = `🎉 *Booking Confirmed!*\n\nYour booking for *${
        updatedBooking.requestFor
      }* on ${updatedBooking.date.toDateString()} is now confirmed.`;
    } else {
      message = `❌ *Booking Cancelled*\n\nYour booking for *${
        updatedBooking.requestFor
      }* on ${updatedBooking.date.toDateString()} was cancelled by admin.`;
    }

    await sendTelegramNotification(updatedBooking.telegramChatId, message);

    res.json(updatedBooking);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
