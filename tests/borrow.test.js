
const request = require("supertest");
const app = require("../src/app");
const prisma = require("../src/db");

describe("POST /api/books/:id/borrow", () => {

    let member;
    let librarian;
    let book;
    let testBookIds = [];

    beforeEach(async () => {
        member = await prisma.user.create({
            data: {
                name: "Test Member",
                email: `member${Date.now()}@test.com`,
                password: "test123",
                role: "MEMBER"
            }
        });

        librarian = await prisma.user.create({
            data: {
                name: "Test Librarian",
                email: `librarian${Date.now()}@test.com`,
                password: "test123",
                role: "LIBRARIAN"
            }
        });

        book = await prisma.book.create({
            data: {
                title: "Test Book",
                author: "Test Author",
                stock: 5
            }
        });

        testBookIds = [book.id];
    });

    afterEach(async () => {
        await prisma.loan.deleteMany({
            where: {
                memberId: member.id
            }
        });

        await prisma.book.deleteMany({
            where: {
                id: { in: testBookIds }
            }
        });

        await prisma.user.deleteMany({
            where: {
                id: {
                    in: [member.id, librarian.id]
                }
            }
        });
    });

    // Test 201 - Successful borrowing
    test("should return 201 when member borrows a book", async () => {
        const response = await request(app)
            .post(`/api/books/${book.id}/borrow`)
            .set("x-user-id", String(member.id))
            .set("x-user-role", "MEMBER");

        expect(response.status).toBe(201);
        expect(response.body.message)
            .toBe("Book borrowed successfully");
    });

    // Test 401 - No authentication
    test("should return 401 without authentication", async () => {
        const response = await request(app)
            .post(`/api/books/${book.id}/borrow`);

        expect(response.status).toBe(401);
    });

    // Test 403 - Librarian cannot borrow
    test("should return 403 for librarian", async () => {
        const response = await request(app)
            .post(`/api/books/${book.id}/borrow`)
            .set("x-user-id", String(librarian.id))
            .set("x-user-role", "LIBRARIAN");

        expect(response.status).toBe(403);
    });

    // Test 404 - Book not found
    test("should return 404 when book does not exist", async () => {
        const response = await request(app)
            .post("/api/books/999999/borrow")
            .set("x-user-id", String(member.id))
            .set("x-user-role", "MEMBER");

        expect(response.status).toBe(404);
    });

    // Test 409 - Maximum loan limit
    test("should return 409 when member has 3 active loans", async () => {

        for (let i = 0; i < 3; i++) {
            const newBook = await prisma.book.create({
                data: {
                    title: `Loan Book ${i}`,
                    author: "Test Author",
                    stock: 5
                }
            });

            testBookIds.push(newBook.id);

            await prisma.loan.create({
                data: {
                    memberId: member.id,
                    bookId: newBook.id
                }
            });
        }

        const response = await request(app)
            .post(`/api/books/${book.id}/borrow`)
            .set("x-user-id", String(member.id))
            .set("x-user-role", "MEMBER");

        expect(response.status).toBe(409);
        expect(response.body.message)
            .toBe("Maximum loan limit reached");
    });

});
afterAll(async () => {
    await prisma.$disconnect();
});