const mongoose = require("mongoose");
const User = require("../Models/userModal");
const GymSlot = require("../Models/gymSlotModal");
const Holiday = require("../Models/holidaysModal");
const GymBooking = require("../Models/GymBookingModal.js");
const { sendTelegramNotification } = require("../config/telegram.js");

const { hashPassword } = require("../config/AuthenticationHelper.js");

const deletionDependencies = {};

const loadModel = (collection) => {
  switch (collection.toLowerCase()) {
    case "users":
      return User;
    case "gym_slots":
      return GymSlot;
    case "holidays":
      return Holiday;
    case "gym_bookings":
      return GymBooking;
    default:
      console.error(`Model for collection "${collection}" not found.`);
      return null;
  }
};

// Main controller factory
const dynamicCrudController = (collection) => {
  const model = loadModel(collection);
  if (!model) return null;

  return {
    create: async (req, res) => {
      try {
        let data = { ...req.body };

        // --- USER-SPECIFIC LOGIC: PASSWORD HASHING ---
        if (collection.toLowerCase() === "users" && data.password) {
          // Hash the password before saving to the database
          data.password = await hashPassword(data.password);
        }
        // ---------------------------------------------

        // Create the new document
        const newDoc = await model.create(data);

        // Emit socket event (if server is configured for it)
        const io = req.app.get("io");
        if (io) {
          io.to(collection).emit(`${collection}_created`, newDoc);
          console.log(`[SOCKET] ${collection}_created emitted:`, newDoc);
        }

        // Return the newly created document and console success or fail

        console.log("New Document Created:", newDoc);
        return res.status(201).json(newDoc);
      } catch (err) {
        console.error("Create error:", err);
        if (err.name === "ValidationError") {
          return res
            .status(400)
            .json({ error: "Validation Failed", details: err.message });
        }
        if (err.code === 11000) {
          // Duplicate key error
          return res.status(400).json({
            error: "Duplicate Key Error",
            details: "A record with this unique value already exists.",
          });
        }
        return res
          .status(500)
          .json({ error: "Creation failed", details: err.message });
      }
    },

    getAll: async (req, res) => {
      try {
        // Destructure query parameters with sensible defaults
        const {
          page = 1,
          limit = 10,
          sort = "createdAt",
          order = "desc",
          filter,
          search,
        } = req.query;

        // 1. Build Query (Filtering and Searching)
        let query = {};

        // Basic Filter: Allows filtering by any field, e.g., /?filter=role:admin
        if (filter) {
          const [field, value] = filter.split(":");
          if (field && value) {
            // Check for valid ObjectId for linking/reference
            if (mongoose.Types.ObjectId.isValid(value)) {
              query[field] = new mongoose.Types.ObjectId(value);
            } else {
              // For exact string values
              query[field] = value;
            }
          }
        }

        // Search: Implement basic text search functionality against string fields
        if (search) {
          // Find all string fields in the model schema to search against (excluding password)
          const searchableFields = Object.keys(model.schema.paths).filter(
            (key) =>
              model.schema.paths[key].instance === "String" &&
              key !== "password"
          );

          if (searchableFields.length > 0) {
            // Create an OR query for all searchable fields using case-insensitive regex
            query.$or = searchableFields.map((field) => ({
              [field]: { $regex: search, $options: "i" },
            }));
          }
        }

        // 2. Build Sort
        const sortOrder = order === "asc" ? 1 : -1; // 1 for ASC, -1 for DESC
        const sortCriteria = { [sort]: sortOrder };

        // 3. Pagination Setup
        const limitNum = parseInt(limit, 10);
        const skip = (parseInt(page, 10) - 1) * limitNum;

        // 4. Execution
        const totalItems = await model.countDocuments(query);
        const items = await model
          .find(query)
          .sort(sortCriteria)
          .skip(skip)
          .limit(limitNum)
          .select("-password");

        return res.status(200).json({
          data: items,
          total: totalItems,
          currentPage: parseInt(page, 10),
          perPage: limitNum,
          totalPages: Math.ceil(totalItems / limitNum),
        });
      } catch (err) {
        console.error("GetAll error:", err);
        return res
          .status(500)
          .json({ error: "Failed to retrieve data", details: err.message });
      }
    },

    // UPDATE a document
    update: async (req, res) => {
      try {
        const itemId = req.params.id;
        let updateData = { ...req.body };

        if (!mongoose.Types.ObjectId.isValid(itemId)) {
          return res.status(400).json({ error: "Invalid ID" });
        }

        // --- USER-SPECIFIC LOGIC: PASSWORD HASHING ---
        if (collection.toLowerCase() === "users" && updateData.password) {
          // Only hash if the password field is present in the update payload
          updateData.password = await hashPassword(updateData.password);
        }
        const updatedDoc = await model.findByIdAndUpdate(itemId, updateData, {
          new: true,
          runValidators: true,
        });

        if (!updatedDoc) {
          return res.status(404).json({ error: "Item not found" });
        }
        if (collection.toLowerCase() === "gym_bookings" && updateData.status) {
          let message = "";

          if (updateData.status === "CONFIRMED") {
            message = `🎉 *Booking Confirmed!*\nYour booking for *${
              updatedDoc.requestFor
            }* on ${updatedDoc.date.toDateString()} from ${
              updatedDoc.timeStart
            } to ${updatedDoc.timeEnd} has been *CONFIRMED*.`;
          } else if (updateData.status === "CANCELLED") {
            message = `❌ *Booking Cancelled*\nYour booking for *${
              updatedDoc.requestFor
            }* on ${updatedDoc.date.toDateString()} from ${
              updatedDoc.timeStart
            } to ${updatedDoc.timeEnd} has been *CANCELLED* by admin.`;
          }

          if (updatedDoc.telegramChatId && message) {
            await sendTelegramNotification(updatedDoc.telegramChatId, message);
            console.log(
              "Telegram notification sent for gym booking:",
              updatedDoc._id
            );
          }
        }
        // Emit socket event
        const io = req.app.get("io");
        if (io) {
          io.to(collection).emit(`${collection}_updated`, updatedDoc);
          console.log(`[SOCKET] ${collection}_updated emitted:`, updatedDoc);
        }

        return res.status(200).json(updatedDoc);
      } catch (err) {
        console.error("Update error:", err);
        // Handle common Mongoose errors like validation or duplicate key
        if (err.name === "ValidationError") {
          return res
            .status(400)
            .json({ error: "Validation Failed", details: err.message });
        }
        if (err.code === 11000) {
          // Duplicate key error
          return res.status(400).json({
            error: "Duplicate Key Error",
            details: "A record with this unique value already exists.",
          });
        }
        return res
          .status(500)
          .json({ error: "Update failed", details: err.message });
      }
    },

    delete: async (req, res) => {
      try {
        const itemId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(itemId)) {
          return res.status(400).json({ error: "Invalid ID" });
        }

        const deps = deletionDependencies[collection.toLowerCase()] || [];

        for (const dep of deps) {
          const query = {};
          const isObjectIdField =
            dep.field.endsWith("._id") ||
            dep.field === "_id" ||
            dep.field.toLowerCase().includes("id");

          if (isObjectIdField) {
            query[dep.field] = new mongoose.Types.ObjectId(itemId);
          } else {
            query[dep.field] = itemId;
          }

          const isReferenced = await dep.model.exists(query);
          if (isReferenced) {
            return res.status(400).json({
              error: "Delete failed",
              details: `Cannot delete ${collection} because it is referenced in ${dep.model.collection.name}`,
            });
          }
        }

        const deletedItem = await model.findByIdAndDelete(itemId);

        if (!deletedItem) {
          return res.status(404).json({ error: "Item not found" });
        }

        const io = req.app.get("io");
        if (io) {
          io.to(collection).emit(`${collection}_deleted`, deletedItem);
          console.log(`[SOCKET] ${collection}_deleted emitted:`, deletedItem);
        }

        return res.status(200).json({ message: "Deleted successfully" });
      } catch (err) {
        console.error("Delete error:", err);
        return res
          .status(400)
          .json({ error: "Delete failed", details: err.message });
      }
    },
  };
};

module.exports = dynamicCrudController;
