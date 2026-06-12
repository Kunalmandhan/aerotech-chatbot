---
title: AeroTech AI Support Chatbot
emoji: 🤖
colorFrom: indigo
colorTo: blue
sdk: docker
app_port: 7860
pinned: false
---

# 🤖 AeroTech AI Support Chatbot

A professional AI-powered customer support chatbot built for **AeroTech Electronics** — a fictional premium consumer electronics brand. Built as a full-stack portfolio project showcasing modern web development, UI/UX design, and AI integration.

![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)
![Gemini AI](https://img.shields.io/badge/Gemini_AI-2.5_Flash-4285F4?logo=google&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🧠 **AI-Powered Responses** | Integrated with Google Gemini 2.5 Flash for intelligent, context-aware conversations powered by assistant **Nexus** |
| 🛍️ **Interactive Product Cards** | Automatically parses product mentions (smartphones, laptops, audio) and renders them as beautiful glassmorphic visual cards with Compare & Buy CTAs |
| 💾 **Session Persistence** | Conversation history is saved automatically to `localStorage` and restored instantly on page reload |
| 🔊 **Voice Output (TTS)** | Text-to-Speech option reads bot replies aloud using Web Speech Synthesis with clean formatting |
| 🎙️ **Voice Input (STT)** | Speech-to-text using the Web Speech API — speak instead of typing |
| 🌗 **Dark / Light Theme** | Toggle between themes with smooth transitions, saved to localStorage |
| 🎨 **Glassmorphism UI** | Premium dark theme with frosted-glass panels, gradient accents, and animated particles |
| 📱 **Fully Responsive** | Mobile-first design with collapsible sidebar and touch-friendly interface |
| 💬 **Smart Fallback** | Works without an API key using keyword matching with context-aware follow-up handling |
| ⚡ **Fast & Lightweight** | Pure vanilla frontend JS, no frameworks, no build tools |

---

## 🛠️ Tech Stack

- **Frontend:** Vanilla HTML, CSS, JavaScript (no frameworks)
- **Backend:** Node.js + Express
- **AI:** Google Gemini 2.5 Flash API
- **Design:** CSS custom properties, glassmorphism, CSS animations
- **Voice (STT & TTS):** Web Speech API (SpeechRecognition & SpeechSynthesis)
- **Deployment:** Docker (Hugging Face Spaces compatible)

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- A [Gemini API key](https://aistudio.google.com/apikey) (free, optional)

### Installation

```bash
# Clone the repository
git clone https://github.com/Kunalmandhan/aerotech-chatbot.git
cd aerotech-chatbot

# Install dependencies
npm install

# Start the server
npm run dev
```

Open **http://localhost:3000** in your browser.

### Enable AI Responses

Create a `.env` file in the root of your project:

```env
GEMINI_API_KEY=your-api-key-here
```

Alternatively, you can set the environment variable directly before starting the server:

```bash
# Windows PowerShell
$env:GEMINI_API_KEY="your-api-key-here"
node server.js

# Linux / macOS
GEMINI_API_KEY=your-api-key-here node server.js
```

> **Note:** The chatbot is configured to run on Google **Gemini 2.5 Flash** for optimal rate limits and performance on free-tier API keys. Without an API key, the chatbot runs in **fallback mode** with smart keyword matching — fully functional, just not as conversational.

---

## 📁 Project Structure

```
aerotech-chatbot/
├── server.js              # Express server + Gemini API proxy + fallback logic
├── public/
│   ├── index.html         # Clean semantic HTML
│   ├── index.css          # Dark glassmorphism theme + light mode
│   └── chatbot.js         # Chat UI, particles, voice, theme toggle, product cards, persistence
├── Dockerfile             # Docker config for deployment
├── package.json
└── README.md
```

---

## 🧠 How It Works

```
User Message
     │
     ▼
┌─────────────┐     ┌──────────────────┐
│  Frontend    │────▶│  POST /api/chat  │
│  chatbot.js  │     │  server.js       │
└─────────────┘     └────────┬─────────┘
                             │
                    ┌────────▼─────────┐
                    │ Gemini API Key?  │
                    └────────┬─────────┘
                        Yes  │  No
                   ┌─────────┴──────────┐
                   ▼                    ▼
          ┌────────────────┐  ┌─────────────────┐
          │ Gemini 2.5     │  │ Keyword Fallback │
          │ Flash API      │  │ + Context Memory │
          └────────────────┘  └─────────────────┘
                   │                    │
                   └─────────┬──────────┘
                             │
                             ▼
                        Bot Response
                             │
                             ▼
                    ┌──────────────────┐
                    │ Frontend Renders │
                    │ Text + Cards     │
                    └──────────────────┘
```

- **With API key:** Messages are sent to Gemini AI with a detailed system prompt containing all AeroTech product data, policies, and personality instructions.
- **Without API key:** A server-side keyword matcher with word-boundary detection and context-aware follow-ups handles responses.
- **Frontend Card Parser:** The client parses the response text for product keywords and renders visual grid cards on completion.

---

## 🎨 Design Highlights

- **Interactive visual cards** in a responsive CSS Grid with Buy Now/Compare actions
- **Animated particle canvas** with connected dots (cyan + violet palette)
- **Frosted glass panels** using `backdrop-filter: blur()`
- **Gradient accents** — cyan → indigo → violet brand identity
- **Micro-animations** — message slide-in, floating welcome icon, typing indicator, pulsing speak button

---

## 🐳 Deployment

### Hugging Face Spaces

1. Create a new Space at [huggingface.co/new-space](https://huggingface.co/new-space) — select **Docker** SDK
2. Push this repo to the Space
3. Add `GEMINI_API_KEY` as a Secret in Space Settings (optional)

### Docker (Any Platform)

```bash
docker build -t aerotech-chatbot .
docker run -p 7860:7860 -e GEMINI_API_KEY=your-key aerotech-chatbot
```

### Railway / Render / Fly.io

This is a standard Node.js app — deploy as-is. Set `PORT` and `GEMINI_API_KEY` as environment variables.

---

## 📝 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/chat` | Send a message, get AI response |
| `GET` | `/api/status` | Check if AI is enabled |
| `GET` | `/api/health` | Server health check |

### POST /api/chat

```json
{
  "message": "What phones do you sell?",
  "history": [
    { "role": "user", "text": "Hi" },
    { "role": "bot", "text": "Hello! How can I help?" }
  ]
}
```

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

<p align="center">
  Built with ❤️ as a portfolio project
</p>
