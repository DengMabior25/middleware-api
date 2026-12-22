
require("dotenv").config();

const express = require("express");

const bookRoutes = require("./routes/book.routes");

const {
    maintenanceMode
} = require("./middleware/maintenance.middleware");

const app = express();

app.use(express.json());

// Maintenance middleware
app.use(maintenanceMode({
    retryAfter: 3600
}));

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        message: "Library API is healthy"
    });
});

// Book routes
app.use("/api/books", bookRoutes);

module.exports = app;
