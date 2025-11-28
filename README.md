# AI Chat App

A robust, real-time AI chat application built with React, Node.js, and Google's Gemini API. This project demonstrates a full-stack implementation of a streaming chat interface with modern features like markdown rendering, theme customization, and message persistence.

## 🚀 Features Implemented

- [x] **Real-time Streaming**: AI responses stream in real-time using WebSockets.
- [x] **Markdown Support**: Full Markdown rendering including tables, lists, and code blocks.
- [x] **Syntax Highlighting**: Code blocks feature syntax highlighting and a dedicated "Copy" button.
- [x] **Theme System**: Toggle between Dark and Light modes (persisted in local storage).
- [x] **Message Persistence**: Chat history is saved locally and restored on reload.
- [x] **Copy to Clipboard**: Easily copy individual messages or code snippets.
- [x] **Typing Indicator**: Visual feedback while the AI is generating a response.
- [x] **Connection Status**: Real-time indicator for WebSocket connection state (Connected, Connecting, Disconnected).
- [x] **Session Context**: Option to provide initial session instructions (System Prompt) for the AI.
- [x] **Reset Functionality**: One-click button to clear chat and start fresh.

## 🛠️ Tech Stack & Libraries

### Frontend
- **Framework**: React 19 + Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Markdown**: `react-markdown`, `remark-gfm`
- **Icons/UI**: Custom SVG icons, Glassmorphism design elements

### Backend
- **Runtime**: Node.js
- **Server**: Express
- **WebSocket**: `ws` library for real-time communication
- **AI SDK**: `@google/generative-ai` (Gemini API)
- **Utilities**: `dotenv` for environment configuration

## ⚙️ Setup Instructions

### Prerequisites
- Node.js (v18+ recommended)
- A Google Gemini API Key

### 1. Clone the Repository
```bash
git clone <repository-url>
cd "App AI agent"
```

### 2. Backend Setup
Navigate to the backend directory and install dependencies:
```bash
cd backend
npm install
```

Create a `.env` file in the root of the project (or inside `backend` if configured that way, but based on current setup it seems to be in the project root or backend):
*Note: The project structure suggests a root `.env` or specific backend configuration. Ensure the backend can find these variables.*

**Required Environment Variables (`.env`):**
```env
GEMINI_API_KEY="your_gemini_api_key_here"
GEMINI_MODEL_NAME="gemini-2.0-flash"
WS_SERVER_PORT=4000
FRONTEND_PORT=5173
VITE_WS_URL="ws://localhost:4000"
SYSTEM_PROMPT="You are a helpful, concise AI assistant."
```

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
Open a new terminal, navigate to the frontend directory, and install dependencies:
```bash
cd frontend
npm install
```

Start the frontend development server:
```bash
npm run dev
```

Access the application at `http://localhost:5173`.

## 📜 Commands

| Scope    | Command        | Description                                      |
|----------|----------------|--------------------------------------------------|
| Backend  | `npm run dev`  | Starts backend with hot-reloading (`ts-node-dev`) |
| Backend  | `npm run build`| Compiles TypeScript to JavaScript                |
| Backend  | `npm start`    | Runs the compiled production server              |
| Frontend | `npm run dev`  | Starts frontend dev server (Vite)                |
| Frontend | `npm run build`| Builds frontend for production                   |
| Frontend | `npm run lint` | Runs ESLint for code quality                     |

## ⏱️ Time Spent
[3:38 PM 28/11/2025]

## 🎥 Demo Video
[https://drive.google.com/file/d/1BPvD7FtZ7_g6i7HssjRVcE_8H4i_e6py/view?usp=sharing]
