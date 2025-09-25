// index.js

// 1. Load environment variables from .env file
require('dotenv').config()

// 2. Import the PostgreSQL client
const { Client } = require('pg')

// 3. Configure the client using the DATABASE_URL from the .env file
const client = new Client({
  connectionString: process.env.DATABASE_URL,
  // Crucial for Render databases which require SSL/TLS
  ssl: {
    rejectUnauthorized: false,
  },
})

async function runDatabaseQuery() {
    try {
        await client.connect();
        console.log("Successfully connected to the Render PostgreSQL database!");

        // --- 1. CREATE THE TABLE ---
        console.log("1. Attempting to create the 'messages' table...");
        const createTableQuery = `
            CREATE TABLE IF NOT EXISTS messages (
                id SERIAL PRIMARY KEY,
                text VARCHAR(255) NOT NULL
            );
        `;
        await client.query(createTableQuery);
        console.log("Table 'messages' ensured to exist.");

        // --- 2. INSERT THE DATA (Save) ---
        const messageText = 'Hello, Render World!';
        console.log(`2. Inserting message: "${messageText}"`);

        // Using parameterized queries ($1) is crucial for security!
        const insertQuery = 'INSERT INTO messages (text) VALUES ($1) RETURNING id;';
        const insertRes = await client.query(insertQuery, [messageText]);

        const newId = insertRes.rows[0].id;
        console.log(`Data successfully saved! New record ID: ${newId}`);

        // --- 3. RETRIEVE THE DATA (Confirmation) ---
        console.log(`3. Retrieving saved data with ID ${newId} for confirmation...`);

        // Select the record we just inserted
        const selectQuery = 'SELECT id, text FROM messages WHERE id = $1;';
        const selectRes = await client.query(selectQuery, [newId]);

        // --- 4. CONFIRMATION CHECK ---
        if (selectRes.rows.length > 0) {
            console.log("\n✅ SUCCESS: Data found and verified!");
            console.log("Retrieved Record:", selectRes.rows[0]);
        } else {
            console.log("❌ FAILURE: Could not find the inserted record.");
        }

    } catch (err) {
        // ... (Error handling remains the same)
        console.error("Database connection or query error:", err.message);
    } finally {
        // ... (Close connection remains the same)
        await client.end();
        console.log("Connection closed.");
    }
}

// Start the process
runDatabaseQuery()
