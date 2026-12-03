const express = require('express');
const app = express();
require('dotenv').config();
const cors = require('cors');
const { analyzeCode, optimizeCode } = require('./service/AIcode');
const runCode = require('./service/run');

// Middleware
app.use(cors({
    origin: "*",
}));
app.use(express.json());

// Analyze code endpoint
app.post('/issue', async (req, res) => {
    try {
        const { code, language } = req.body;
        if (!code) {
            return res.status(400).json({ error: "No code provided" });
        }
        const issue = await analyzeCode(code, language);
        return res.json(issue);
    } catch (error) {
        console.error("Error analyzing code:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
});

// Optimize code endpoint
app.post('/optimize', async (req, res) => {
    try {
        const { code, language } = req.body;
        if (!code) {
            return res.status(400).json({ error: "No code provided" });
        }
        const optimized = await optimizeCode(code, language);
        return res.json(optimized);
    } catch (error) {
        console.error("Error optimizing code:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
});
// Run code endpoint
app.post('/run', async (req, res) => {
    try {
        const { code, language } = req.body;
        if (!code || !language) {
            return res.status(400).json({ error: "Code and language are required" });
        }
        const output = await runCode(code, language);
        return res.json(output);
    } catch (error) {
        console.error("Error running code:", error);
        return res.status(500).json({ error: error.message || "Internal server error" });
    }
});
// Start server using the port assigned by the hosting platform (or 3000 locally).
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});