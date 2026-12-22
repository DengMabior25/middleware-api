
function maintenanceMode(options = {}) {
    const retryAfter = options.retryAfter || 3600;

    return (req, res, next) => {

        // Allow health check
        if (req.method === "GET" && req.path === "/health") {
            return next();
        }

        // Check maintenance mode
        if (process.env.MAINTENANCE === "true") {
            res.set("Retry-After", String(retryAfter));

            return res.status(503).json({
                message: "Service temporarily unavailable for maintenance"
            });
        }

        next();
    };
}

module.exports = { maintenanceMode };
