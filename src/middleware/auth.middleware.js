
function requireAuth(req, res, next) {
    const userId = req.headers["x-user-id"];
    const userRole = req.headers["x-user-role"];

    if (!userId || !userRole) {
        return res.status(401).json({
            message: "Authentication required"
        });
    }

    if (!["MEMBER", "LIBRARIAN"].includes(userRole)) {
        return res.status(401).json({
            message: "Invalid user role"
        });
    }

    req.user = {
        id: Number(userId),
        role: userRole
    };

    next();
}

module.exports = { requireAuth };
