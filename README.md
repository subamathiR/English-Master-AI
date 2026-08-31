# 🎓 English Master AI

> An intelligent, interactive English learning ecosystem powered by Generative AI and Speech Recognition.

English Master AI is a comprehensive, gamified web application designed to take users from foundational CEFR levels (**A1**) all the way to native fluency (**C2**). By combining **speech-to-text pronunciation analysis** with high-speed **Large Language Models (via Groq API)**, it acts as a 24/7 personal tutor, speaking coach, and exam preparation dashboard.

---

## 🌟 Key Features

*   💬 **AI Personal Tutor:** Real-time conversational tutoring powered by the Groq API. Automatically detects grammatical mistakes, explains corrections, and maintains full chat history support (see [`AITutorPage.jsx`](file:///d:/English%20Master%20AI/src/pages/AITutorPage.jsx) and the proxy route [`ai.js`](file:///d:/English%20Master%20AI/server/routes/ai.js)).
*   🗣️ **Pronunciation & Speaking Coach:** Speech analysis driven by native web browser speech recognition. Evaluates speaking speed, unique vocabulary, sentence structure, and coherence while matching keyword prompts (see [`SpeakingPage.jsx`](file:///d:/English%20Master%20AI/src/pages/SpeakingPage.jsx) and [`PronunciationPage.jsx`](file:///d:/English%20Master%20AI/src/pages/PronunciationPage.jsx)).
*   🏆 **Gamified Hub:** Word Matcher (definition matching), Word Scramble, and Hangman Master games. Accumulate XP points, complete daily achievements, and climb the leaderboard (see [`GamesPage.jsx`](file:///d:/English%20Master%20AI/src/pages/GamesPage.jsx) and [`LeaderboardPage.jsx`](file:///d:/English%20Master%20AI/src/pages/LeaderboardPage.jsx)).
*   📈 **Comprehensive Learning Analytics:** Beautiful, interactive charts tracking progress across vocabulary, speaking, grammar, writing, and active training sessions (see [`AnalyticsPage.jsx`](file:///d:/English%20Master%20AI/src/pages/AnalyticsPage.jsx)).
*   💼 **Exam & Career Prep:** Guided mock interviews and targeted practice for IELTS & TOEFL certifications (see [`InterviewPage.jsx`](file:///d:/English%20Master%20AI/src/pages/InterviewPage.jsx), [`IELTSPage.jsx`](file:///d:/English%20Master%20AI/src/pages/IELTSPage.jsx), and [`TOEFLPage.jsx`](file:///d:/English%20Master%20AI/src/pages/TOEFLPage.jsx)).
*   🏫 **Classroom Administration:** Dedicated dashboards for Teachers to assign training goals and Admins to inspect database registrations and statistics (see [`TeacherPage.jsx`](file:///d:/English%20Master%20AI/src/pages/TeacherPage.jsx) and [`AdminPage.jsx`](file:///d:/English%20Master%20AI/src/pages/AdminPage.jsx)).

---

## 🏗️ Architecture

```mermaid
graph TD
    A[React Client - SPA] -->|HTTPS Requests / JWT Auth| B[Express Backend API]
    A -->|Native Web Speech APIs| C[Speech Recognition Engine]
    B -->|Mongoose ODM| D[(MongoDB Database)]
    B -->|Proxy Requests| E[Groq API Cloud]
```

---

## 🛠️ Tech Stack & Dependencies

### Frontend
*   **Core:** React (Vite template), React Router DOM (v7)
*   **Styling:** CSS variables, Framer Motion (micro-animations), Lucide Icons
*   **Charts:** Recharts (data visualization)
*   **HTTP Client:** Axios

### Backend
*   **Runtime:** Node.js, Express.js (v5)
*   **Database:** MongoDB via Mongoose
*   **Security:** JWT (JSON Web Tokens), BCrypt.js password hashing
*   **Integration:** Groq Cloud API for AI inference

---

## 📁 Repository Structure

*   [`src/`](file:///d:/English%20Master%20AI/src) - Frontend Application Source
    *   [`App.jsx`](file:///d:/English%20Master%20AI/src/App.jsx) - Client router configuration and entry shell.
    *   [`pages/`](file:///d:/English%20Master%20AI/src/pages) - Feature-based routing pages (e.g. speaking, mock interviews, AI tutor).
    *   [`contexts/`](file:///d:/English%20Master%20AI/src/contexts) - React Context providers for global themes and user auth.
*   [`server/`](file:///d:/English%20Master%20AI/server) - Backend API Service Source
    *   [`index.js`](file:///d:/English%20Master%20AI/server/index.js) - App listener, database connection setup, and middleware integration.
    *   [`routes/`](file:///d:/English%20Master%20AI/server/routes) - REST route definitions mapping authentication, administration, leaderboard, user endpoints, and AI integrations.
    *   [`models/`](file:///d:/English%20Master%20AI/server/models) - Mongoose schemas representing the users and AI tutoring message streams.
    *   [`seed.js`](file:///d:/English%20Master%20AI/server/seed.js) - Script for seeding mockup database tables.

---

## 🚀 Getting Started

### Prerequisites
*   Node.js (v18+)
*   MongoDB Instance (running locally on `mongodb://localhost:27017` or cloud URI)
*   Groq API Key (Sign up at [Groq Console](https://console.groq.com/))

### 1. Environment Configurations
Configure the database and API environment variables by creating `.env` files:

#### Root Environment: [`.env`](file:///d:/English%20Master%20AI/.env)
```env
VITE_API_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your-google-client-id
GROQ_API_KEY=your-groq-api-key
GROQ_MODEL=openai/gpt-oss-120b
```

#### Server Environment: [`server/.env`](file:///d:/English%20Master%20AI/server/.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/english-master-ai
JWT_SECRET=your-secure-jwt-secret-key
GROQ_API_KEY=your-groq-api-key
GROQ_MODEL=openai/gpt-oss-120b
```

### 2. Install Dependencies
Run the command below in the root directory:
```bash
# Install root & frontend dependencies
npm install

# Install server dependencies
cd server
npm install
cd ..
```

### 3. Run the Application
Start both the Frontend client and the Express backend API simultaneously using the root development script:
```bash
npm run dev
```

*   **Frontend Client:** Runs at `http://localhost:5173`
*   **Express API Backend:** Runs at `http://localhost:5000`

---

## 🔒 Linting & Quality Assurance

The codebase is configured with **Oxlint** for ultra-fast linting rules. To lint the project files, execute:
```bash
npm run lint
```
