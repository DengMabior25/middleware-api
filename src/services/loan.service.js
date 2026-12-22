
const prisma = require("../db");

async function borrowBook(bookId, memberId) {
    return prisma.$transaction(async (tx) => {
        const book = await tx.book.findUnique({
            where: { id: bookId }
        });

        if (!book) {
            const error = new Error("Book not found");
            error.status = 404;
            throw error;
        }

        const activeLoanCount = await tx.loan.count({
            where: {
                memberId,
                returnedAt: null
            }
        });

        if (activeLoanCount >= 3) {
            const error = new Error("Maximum loan limit reached");
            error.status = 409;
            throw error;
        }

        const stockUpdate = await tx.book.updateMany({
            where: {
                id: bookId,
                stock: { gt: 0 }
            },
            data: {
                stock: { decrement: 1 }
            }
        });

        if (stockUpdate.count === 0) {
            const error = new Error("Book is out of stock");
            error.status = 409;
            throw error;
        }

        return tx.loan.create({
            data: {
                memberId,
                bookId
            }
        });
    });
}

async function returnBook(bookId, memberId, userRole) {
    return prisma.$transaction(async (tx) => {

        const loan = await tx.loan.findFirst({
            where: {
                bookId: bookId,
                returnedAt: null
            }
        });

        if (!loan) {
            const error = new Error("Active loan not found");
            error.status = 404;
            throw error;
        }

        // Check permission
        if (
            userRole !== "LIBRARIAN" &&
            loan.memberId !== memberId
        ) {
            const error = new Error("You cannot return this book");
            error.status = 403;
            throw error;
        }

        const updatedLoan = await tx.loan.update({
            where: { id: loan.id },
            data: { returnedAt: new Date() }
        });

        await tx.book.update({
            where: { id: bookId },
            data: { stock: { increment: 1 } }
        });

        return updatedLoan;
    });
}

module.exports = { borrowBook, returnBook };
