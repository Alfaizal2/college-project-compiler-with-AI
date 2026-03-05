const express = require('express');
const cors = require('cors');
const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const RAPID_API_KEY = "4698c70672msh9c88aeae0cdcf4cp12c0e0jsnb157d5b16485";

// Socket.io for Collaboration
io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('join-project', (projectId) => {
        socket.join(projectId);
        console.log(`Socket ${socket.id} joined project ${projectId}`);
    });

    socket.on('code-change', (data) => {
        // Broadcast change to others in the same project
        socket.to(data.projectId).emit('code-update', data);
    });

    socket.on('cursor-move', (data) => {
        socket.to(data.projectId).emit('cursor-update', data);
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

// Helper: Fetch with timeout
async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    try {
        return await fetch(url, { ...options, signal: controller.signal });
    } finally {
        clearTimeout(timeoutId);
    }
}

// Proxy for Grok-2 Chat
app.post('/api/chat', async (req, res) => {
    try {
        const response = await fetchWithTimeout('https://grok-2-by-xai.p.rapidapi.com/', {
            method: 'POST',
            headers: {
                'x-rapidapi-key': RAPID_API_KEY,
                'x-rapidapi-host': 'grok-2-by-xai.p.rapidapi.com',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(req.body)
        });

        if (!response.ok) {
            const txt = await response.text();
            console.error("Grok API Error Response:", txt);
            return res.status(response.status).json({ error: txt || "API Error" });
        }

        const data = await response.json().catch(() => {
            throw new Error("Failed to parse Grok API response as JSON");
        });
        res.json(data);
    } catch (error) {
        console.error("Grok API Error:", error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/run', async (req, res) => {
    try {
        const response = await fetchWithTimeout('https://judge0-ce.p.rapidapi.com/submissions?base64_encoded=true&wait=true', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-RapidAPI-Key': RAPID_API_KEY,
                'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
            },
            body: JSON.stringify(req.body)
        });

        if (!response.ok) {
            const txt = await response.text();
            console.error("Judge0 API Error Response:", txt);

            let errorMessage = "The compiler encountered an issue.";
            if (response.status === 400) errorMessage = "Invalid code submission. Please check your source code.";
            if (response.status === 401 || response.status === 403) errorMessage = "Compiler authentication failed (API Key issue).";
            if (response.status === 429) errorMessage = "Too many requests. Please slow down.";
            if (response.status >= 500) errorMessage = "The compilation server is temporarily unavailable.";

            return res.status(response.status).json({ error: errorMessage, details: txt });
        }

        const data = await response.json().catch(() => {
            throw new Error("Failed to parse Judge0 API response as JSON");
        });
        res.json(data);
    } catch (error) {
        console.error("Judge0 API Error:", error);
        res.status(500).json({ error: "Could not connect to compilation service." });
    }
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});

