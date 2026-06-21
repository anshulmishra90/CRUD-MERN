const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const cors = require("cors");
dotenv.config();

connectDB();

const app = express();

app.use(express.json());
app.use(cors());
const employeeRoutes = require("./routes/employeeRoutes");

app.use("/api/employees", employeeRoutes);

app.listen(process.env.PORT, () => {
    console.log(`Server Running on Port ${process.env.PORT}`);
});