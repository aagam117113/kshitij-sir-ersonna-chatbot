# Scaler Persona Chatbot

An AI-powered chatbot that lets you have real conversations with three Scaler/InterviewBit personalities — **Anshuman Singh**, **Abhimanyu Saxena**, and **Kshitij Mishra**.

![Chat Interface](https://img.shields.io/badge/Status-Live-brightgreen) ![Netlify](https://img.shields.io/badge/Deployed-Netlify-blue)

---

## 🚀 Features

- **3 Distinct AI Personas** — Each with a unique system prompt, communication style, and personality
- **Persona Switcher** — Toggle between personas; conversation resets on switch
- **Suggestion Chips** — Quick-start questions tailored to each persona
- **Typing Indicator** — Animated dots while the AI responds
- **Error Handling** — Graceful toast notifications for API or network failures
- **Responsive Design** — Works beautifully on desktop and mobile
- **Secure API** — API key stored server-side via Netlify Functions (never exposed to the client)

---

## 🛠️ Tech Stack

| Layer         | Technology               |
|---------------|--------------------------|
| Frontend      | HTML, CSS, JavaScript    |
| Backend       | Netlify Serverless Functions |
| AI Model      | Google Gemini 2.0 Flash  |
| Deployment    | Netlify                  |

---

## 📸 Screenshots

> _Add screenshots of the app here after deployment._

---

## 🏗️ Setup Instructions

### Prerequisites
- Node.js (v18+)
- npm
- A [Google AI Studio](https://aistudio.google.com/apikey) API key

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/persona-chatbot.git
cd persona-chatbot
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
```bash
cp .env.example .env
```
Open `.env` and replace the placeholder with your real Gemini API key:
```
GEMINI_API_KEY=your_real_api_key_here
```

### 4. Run Locally
```bash
npx netlify dev
```
The app will open at `http://localhost:8888`.

---

## 🌐 Deployment

### Deploy to Netlify

1. Push the repo to GitHub
2. Go to [Netlify](https://app.netlify.com) → **Add New Site** → **Import from Git**
3. Select your repo, set:
   - **Build command**: (leave blank or `npm run build`)
   - **Publish directory**: `public`
4. Add environment variable in Netlify dashboard:
   - **Key**: `GEMINI_API_KEY`
   - **Value**: your real API key
5. Deploy!

### 🔗 Live Demo
> _kshitijsirpersonachatbot.netlify.app

---

## 📂 Project Structure

```
persona-chatbot/
├── public/
│   ├── index.html          # Main HTML
│   ├── style.css           # Styles (dark theme, responsive)
│   └── app.js              # Frontend logic
├── netlify/
│   └── functions/
│       └── chat.mjs        # Serverless API proxy
├── .env.example            # Environment variable template
├── .gitignore
├── netlify.toml            # Netlify configuration
├── package.json
├── prompts.md              # All system prompts (annotated)
├── reflection.md           # 300–500 word reflection
└── README.md               # This file
```

---

## 📝 License

This project is built as an assignment for Scaler Academy — Prompt Engineering module.
