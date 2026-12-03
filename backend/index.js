const express = require('express');
const app = express();
require('dotenv').config();
const cors = require('cors');
const analyzeCode = require('./service/AIcode');

// Middleware
app.use(cors({
    origin: "*",
}));
app.use(express.json());

// Analyze code endpoint
app.post('/issue', async (req, res) => {
    try {
        const { code } = req.body;
        if (!code) {
            return res.status(400).json({ error: "No code provided" });
        }
        console.log(code);
        const issue = await analyzeCode(code);
        return res.json(issue);
    } catch (error) {
        console.error("Error analyzing code:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
});
// Do not expose code execution on a public server without an isolated sandbox.
app.post('/run', (req, res) => {
    return res.status(503).json({ error: "Code execution is temporarily unavailable." });
});
// Start server using the port assigned by the hosting platform (or 3000 locally).
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});