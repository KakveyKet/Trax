const mongoose = require("mongoose");

// Define possible values for Type and Status to enforce data consistency
const bookingTypes = ["CLASS", "PERSONAL_TRAINING", "FACILITY_RENTAL"];
const bookingStatuses = [
  "PENDING",
  "CONFIRMED",
  "CANCELLED",
  "COMPLETED",
  "EXPIRED",
];

const gymBookingSchema = new mongoose.Schema(
  {
    employeeId: {
      type: String,
      required: true,
      maxlength: 20,
      index: true,
    },

    type: {
      type: String,
      required: true,
      enum: bookingTypes,
      default: "CLASS",
      maxlength: 50,
    },

    requestFor: {
      type: String,
      required: true,
      maxlength: 50,
    },

    date: {
      type: Date,
      required: true,
      index: true,
    },

    timeStart: {
      type: String,
      required: true,
      match: /^\d{2}:\d{2}$/,
    },

    timeEnd: {
      type: String,
      required: true,
      match: /^\d{2}:\d{2}$/,
    },

    partySize: {
      type: Number,
      required: true,
      min: 1,
    },

    recurringEnabled: {
      type: Boolean,
      default: false,
    },

    recurringEndDate: {
      type: Date,
      required: function () {
        return this.recurringEnabled;
      },
    },

    recurringSkipHolidays: {
      type: Boolean,
      default: true,
    },

    recommendation: {
      type: String,
      maxlength: 500,
      default: "",
    },

    status: {
      type: String,
      required: true,
      enum: bookingStatuses,
      default: "PENDING",
      maxlength: 20,
    },

    isConflict: {
      type: Boolean,
      default: false,
    },

    isHoliday: {
      type: Boolean,
      default: false,
    },

    // ⭐ ADD THIS ⭐
    telegramChatId: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const GymBooking = mongoose.model("GymBooking", gymBookingSchema);

module.exports = GymBooking;
