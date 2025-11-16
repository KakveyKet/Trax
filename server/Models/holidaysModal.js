const mongoose = require("mongoose");

// Define the schema for a Holiday
const holidaySchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
      unique: true, // A holiday should only be defined once per date
      index: true,
    },

    name: {
      type: String,
      required: true,
      maxlength: 100,
    },

    isClosed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt fields
  }
);

// Create the model
const Holiday = mongoose.model("Holiday", holidaySchema);

module.exports = Holiday;
