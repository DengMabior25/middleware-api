const express = require("express");
const { requireAuth } = require("../middleware/auth.middleware");
const { borrowBook } = require("../services/loan.service");

const router = express.Router();

router.post("/:id/borrow", requireAuth, async (req, res) => {
    if (req.user.role !== "MEMBER") {
        return res.status(403).json({
            message: "Only members can borrow books"
        });
    }

    try {
        const bookId = Number(req.params.id);

        if (!Number.isInteger(bookId) || bookId <= 0) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        const loan = await borrowBook(bookId, req.user.id);

        res.status(201).json({
            message: "Book borrowed successfully",
            loan
        });
    } catch (error) {
        res.status(error.status || 500).json({
            message: error.message
        });
    }
});

module.exports = router;
