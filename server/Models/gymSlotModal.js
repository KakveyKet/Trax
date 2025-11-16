const mongoose = require("mongoose");

// Define the schema for a single Gym Slot
const gymSlotSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
      index: true,
    },

    timeStart: {
      type: String,
      required: true,
      match: /^\d{2}:\d{2}$/, // Basic validation for HH:MM format
    },

    timeEnd: {
      type: String,
      required: true,
      match: /^\d{2}:\d{2}$/, // Basic validation for HH:MM format
    },

    // capacity_left: Tracks how many spots remain in the slot.
    capacityLeft: {
      type: Number,
      required: true,
      min: 0,
    },

    // is_conflict: Boolean flag for administrative use (e.g., double-booked resources).
    isConflict: {
      type: Boolean,
      default: false,
    },

    // is_holiday: Boolean flag to denote if the slot falls on a holiday.
    isHoliday: {
      type: Boolean,
      default: false,
    },

    fullStartTime: {
      type: Date,
      virtual: true,
      get() {
        // Helper function to create a Date object from the separate date and time strings
        const [hours, minutes] = this.timeStart.split(":").map(Number);
        const fullDate = new Date(this.date);
        fullDate.setHours(hours, minutes, 0, 0);
        return fullDate;
      },
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt fields
  }
);

// Add a unique index to prevent creating duplicate slots for the exact same time/day
gymSlotSchema.index({ date: 1, timeStart: 1 }, { unique: true });

// Create the model
const GymSlot = mongoose.model("GymSlot", gymSlotSchema);

module.exports = GymSlot;
