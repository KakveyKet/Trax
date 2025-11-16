const mongoose = require("mongoose");

// Define the schema based on the SQL table structure
const userSchema = new mongoose.Schema(
  {
    employee_id: {
      type: String, // Corresponds to varchar(20)
      required: true, // Corresponds to the NN (NOT NULL) constraint
      unique: true, // Assuming employee_id should be unique
    },
    name: {
      type: String,
      required: true, // Corresponds to varchar(100) NOT NULL
    },
    department: {
      type: String, // Corresponds to varchar(100)
    },
    phone: {
      type: String,
      required: true,
    },
    telegram_id: {
      type: String, // Corresponds to varchar(50)
    },
    role: {
      type: String, // Corresponds to varchar(20)
      enum: ["user", "admin", "guest"], // Recommended: Restrict to specific roles
      default: "user",
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

module.exports = User;
