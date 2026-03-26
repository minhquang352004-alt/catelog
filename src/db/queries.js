const pool = require("./pool");

async function listBooks(limit, offset) {
    const { rows } = await pool.query(
        "SELECT b.id, b.title, b.isbn, b.description, b.publish_year, b.subject_id, s.name AS subject_name, " +
        "COALESCE(json_agg(json_build_object('id', a.id, 'name', a.name)) FILTER (WHERE a.id IS NOT NULL), '[]') AS authors " +
        "FROM books b " +
        "LEFT JOIN subjects s ON s.id = b.subject_id " +
        "LEFT JOIN book_authors ba ON ba.book_id = b.id " +
        "LEFT JOIN authors a ON a.id = ba.author_id " +
        "GROUP BY b.id, s.name " +
        "ORDER BY b.id " +
        "LIMIT $1 OFFSET $2", [limit, offset]
    );
    return rows;
}

async function getBookById(id) {
    const { rows } = await pool.query(
        "SELECT b.id, b.title, b.isbn, b.description, b.publish_year, b.subject_id, s.name AS subject_name, " +
        "COALESCE(json_agg(json_build_object('id', a.id, 'name', a.name)) FILTER (WHERE a.id IS NOT NULL), '[]') AS authors " +
        "FROM books b " +
        "LEFT JOIN subjects s ON s.id = b.subject_id " +
        "LEFT JOIN book_authors ba ON ba.book_id = b.id " +
        "LEFT JOIN authors a ON a.id = ba.author_id " +
        "WHERE b.id = $1 " +
        "GROUP BY b.id, s.name", [id]
    );
    return rows[0] || null;
}

async function createBook(book) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const insert = await client.query(
            "INSERT INTO books (title, isbn, description, publish_year, subject_id) VALUES ($1, $2, $3, $4, $5) RETURNING id", [book.title, book.isbn, book.description, book.publishYear, book.subjectId]
        );
        const bookId = insert.rows[0].id;
        if (book.authorIds && book.authorIds.length > 0) {
            const values = book.authorIds.map((authorId, index) => `($1, $${index + 2})`).join(", ");
            await client.query(
                `INSERT INTO book_authors (book_id, author_id) VALUES ${values}`, [bookId, ...book.authorIds]
            );
        }
        await client.query("COMMIT");
        return await getBookById(bookId);
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
}

async function updateBook(id, book) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        await client.query(
            "UPDATE books SET title = $1, isbn = $2, description = $3, publish_year = $4, subject_id = $5 WHERE id = $6", [book.title, book.isbn, book.description, book.publishYear, book.subjectId, id]
        );
        await client.query("DELETE FROM book_authors WHERE book_id = $1", [id]);
        if (book.authorIds && book.authorIds.length > 0) {
            const values = book.authorIds.map((authorId, index) => `($1, $${index + 2})`).join(", ");
            await client.query(
                `INSERT INTO book_authors (book_id, author_id) VALUES ${values}`, [id, ...book.authorIds]
            );
        }
        await client.query("COMMIT");
        return await getBookById(id);
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
}

async function deleteBook(id) {
    const { rowCount } = await pool.query("DELETE FROM books WHERE id = $1", [id]);
    return rowCount > 0;
}

async function listAuthors(limit, offset) {
    const { rows } = await pool.query(
        "SELECT id, name, bio FROM authors ORDER BY id LIMIT $1 OFFSET $2", [limit, offset]
    );
    return rows;
}

async function getAuthorById(id) {
    const { rows } = await pool.query("SELECT id, name, bio FROM authors WHERE id = $1", [id]);
    return rows[0] || null;
}

async function createAuthor(author) {
    const { rows } = await pool.query(
        "INSERT INTO authors (name, bio) VALUES ($1, $2) RETURNING id", [author.name, author.bio]
    );
    return await getAuthorById(rows[0].id);
}

async function updateAuthor(id, author) {
    await pool.query("UPDATE authors SET name = $1, bio = $2 WHERE id = $3", [author.name, author.bio, id]);
    return await getAuthorById(id);
}

async function deleteAuthor(id) {
    const { rowCount } = await pool.query("DELETE FROM authors WHERE id = $1", [id]);
    return rowCount > 0;
}

async function listSubjects(limit, offset) {
    const { rows } = await pool.query(
        "SELECT id, name FROM subjects ORDER BY id LIMIT $1 OFFSET $2", [limit, offset]
    );
    return rows;
}

async function getSubjectById(id) {
    const { rows } = await pool.query("SELECT id, name FROM subjects WHERE id = $1", [id]);
    return rows[0] || null;
}

async function createSubject(subject) {
    const { rows } = await pool.query(
        "INSERT INTO subjects (name) VALUES ($1) RETURNING id", [subject.name]
    );
    return await getSubjectById(rows[0].id);
}

async function updateSubject(id, subject) {
    await pool.query("UPDATE subjects SET name = $1 WHERE id = $2", [subject.name, id]);
    return await getSubjectById(id);
}

async function deleteSubject(id) {
    const { rowCount } = await pool.query("DELETE FROM subjects WHERE id = $1", [id]);
    return rowCount > 0;
}

async function searchBooks(query, limit, offset) {
    const { rows } = await pool.query(
        "SELECT b.id, b.title, b.isbn, b.description, b.publish_year, b.subject_id, s.name AS subject_name, " +
        "COALESCE(json_agg(json_build_object('id', a.id, 'name', a.name)) FILTER (WHERE a.id IS NOT NULL), '[]') AS authors " +
        "FROM books b " +
        "LEFT JOIN subjects s ON s.id = b.subject_id " +
        "LEFT JOIN book_authors ba ON ba.book_id = b.id " +
        "LEFT JOIN authors a ON a.id = ba.author_id " +
        "WHERE b.title ILIKE $1 OR a.name ILIKE $1 " +
        "GROUP BY b.id, s.name " +
        "ORDER BY b.id " +
        "LIMIT $2 OFFSET $3", [`%${query}%`, limit, offset]
    );
    return rows;
}

module.exports = {
    listBooks,
    getBookById,
    createBook,
    updateBook,
    deleteBook,
    listAuthors,
    getAuthorById,
    createAuthor,
    updateAuthor,
    deleteAuthor,
    listSubjects,
    getSubjectById,
    createSubject,
    updateSubject,
    deleteSubject,
    searchBooks
};