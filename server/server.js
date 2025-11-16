const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const dynamicRouter = require("./router/DynamicRouter");
const bookingRoutes = require("./router/bookingRoutes");

dotenv.config();

const app = express();
app.use(express.json());
connectDB();
app.use("/api", dynamicRouter);
app.use("/api", bookingRoutes);
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
