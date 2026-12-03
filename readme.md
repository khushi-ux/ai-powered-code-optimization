# AI-Powered Code Editor & Optimizer

An AI-powered web code editor built with React, Monaco Editor, Express, and Google Gemini. It lets you write code in multiple languages, analyze it for bugs and logical errors, optimize it for performance and readability, and download the generated reports.

## Features

- **Multi-Language Code Editor**: Powered by `@monaco-editor/react` with support for JavaScript, Python, Java, C, and C++.
- **Analyze Code**: Uses Google Gemini (`@google/genai`) to inspect your code, identify bugs or logical errors, and provide a corrected version with explanations.
- **Optimize Code**: Uses Google Gemini to optimize your code for better time/space complexity, readability, and best practices, including a before/after complexity comparison.
- **Download Reports**: Export analysis or optimization results as a `.txt` file.
- **Authentication**: User sign-in and sign-up powered by Clerk (`@clerk/react`).

## Interface & Screenshots

### Editor Interface
![Interface](assets/demo3.png)

### Run Code
![Run Code](assets/demo4.png)

### Logical Error Detection
![Logical Error](assets/demo5.png)

### Analyze Code (Detailed Explanation + Corrected Code)
![Analyze Code](assets/demo6.png)

### Download Issues
![Download Issues](assets/demo2.png)

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- A [Google Gemini API key](https://aistudio.google.com/)
- A [Clerk](https://clerk.com/) publishable key for authentication

### 1. Backend Setup
```bash
cd backend
npm install
```

Create a `backend/.env` file:
```env
GEMINI_API_KEY=your_gemini_api_key
PORT=3000
```

Start the backend server:
```bash
node index.js
```

### 2. Frontend Setup
```bash
cd frontend
npm install
```

Create a `frontend/.env.local` file (see `frontend/.env.example`):
```env
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_API_URL=http://localhost:3000
```

Start the frontend development server:
```bash
npm run dev
```
