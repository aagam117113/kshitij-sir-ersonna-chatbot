// ============================================
// SCALER PERSONA CHATBOT — MAIN APP LOGIC
// ============================================

const PERSONAS = {
    anshuman: {
        name: "Anshuman Singh",
        initials: "AS",
        role: "Engineering & Tech",
        welcome: "Hey! I'm Anshuman Singh. Ask me anything about engineering, tech, or building products at scale.",
        suggestions: [
            "What's your approach to system design?",
            "How do you mentor engineers at Scaler?",
            "What tech stack excites you the most?",
            "Tips for cracking tech interviews?"
        ]
    },
    abhimanyu: {
        name: "Abhimanyu Saxena",
        initials: "AX",
        role: "Co-founder & Strategy",
        welcome: "Hi there! I'm Abhimanyu Saxena. Let's talk about startups, strategy, or scaling an ed-tech business.",
        suggestions: [
            "How did you start InterviewBit?",
            "What's your advice for first-time founders?",
            "How does Scaler approach curriculum design?",
            "What challenges did you face scaling Scaler?"
        ]
    },
    kshitij: {
        name: "Kshitij Mishra",
        initials: "KM",
        role: "Academics & Mentoring",
        welcome: "Hello! I'm Kshitij Mishra. Happy to chat about academics, problem-solving, and career guidance.",
        suggestions: [
            "How should I prepare for DSA interviews?",
            "What's the best way to learn system design?",
            "How do you structure a study plan?",
            "Tips for staying consistent while learning?"
        ]
    }
};

// ============================================
// STATE
// ============================================
let activePersona = "anshuman";
let conversationHistory = []; // { role: 'user'|'assistant', content: string }
let isLoading = false;

// ============================================
// DOM REFERENCES
// ============================================
const chatArea = document.getElementById("chatArea");
const suggestionsArea = document.getElementById("suggestionsArea");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const personaSwitcher = document.getElementById("personaSwitcher");
const activePersonaBadge = document.getElementById("activePersonaBadge");
const activePersonaNameEl = document.getElementById("activePersonaName");

// ============================================
// INITIALIZE
// ============================================
function init() {
    switchPersona(activePersona);
    setupEventListeners();
}

function setupEventListeners() {
    // Persona buttons
    personaSwitcher.addEventListener("click", (e) => {
        const btn = e.target.closest(".persona-btn");
        if (!btn || isLoading) return;
        const persona = btn.dataset.persona;
        if (persona && persona !== activePersona) {
            switchPersona(persona);
        }
    });

    // Send button
    sendBtn.addEventListener("click", sendMessage);

    // Enter to send (Shift+Enter for new line)
    messageInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    // Auto-resize textarea
    messageInput.addEventListener("input", () => {
        messageInput.style.height = "auto";
        messageInput.style.height = Math.min(messageInput.scrollHeight, 120) + "px";
    });

    // Suggestion chip clicks (delegated)
    suggestionsArea.addEventListener("click", (e) => {
        const chip = e.target.closest(".suggestion-chip");
        if (chip && !isLoading) {
            messageInput.value = chip.textContent;
            sendMessage();
        }
    });
}

// ============================================
// PERSONA SWITCHING
// ============================================
function switchPersona(personaKey) {
    activePersona = personaKey;
    conversationHistory = [];

    // Update body class for accent colors
    document.body.className = `persona-${personaKey}`;

    // Update active button
    document.querySelectorAll(".persona-btn").forEach((btn) => {
        btn.classList.toggle("persona-btn--active", btn.dataset.persona === personaKey);
    });

    // Update header badge
    activePersonaNameEl.textContent = PERSONAS[personaKey].name;

    // Render welcome
    renderWelcome();

    // Render suggestions
    renderSuggestions();

    // Focus input
    messageInput.value = "";
    messageInput.style.height = "auto";
    messageInput.focus();
}

// ============================================
// RENDER FUNCTIONS
// ============================================
function renderWelcome() {
    const persona = PERSONAS[activePersona];
    chatArea.innerHTML = `
    <div class="welcome">
      <div class="welcome__icon">${persona.initials}</div>
      <h2 class="welcome__title">Chat with ${persona.name}</h2>
      <p class="welcome__subtitle">${persona.welcome}</p>
    </div>
  `;
}

function renderSuggestions() {
    const persona = PERSONAS[activePersona];
    suggestionsArea.innerHTML = persona.suggestions
        .map((s) => `<button class="suggestion-chip">${s}</button>`)
        .join("");
}

function clearSuggestions() {
    suggestionsArea.innerHTML = "";
}

function appendMessage(role, content) {
    // Remove welcome screen if present
    const welcomeEl = chatArea.querySelector(".welcome");
    if (welcomeEl) welcomeEl.remove();

    const persona = PERSONAS[activePersona];
    const isUser = role === "user";

    const msgEl = document.createElement("div");
    msgEl.className = `message message--${isUser ? "user" : "bot"}`;

    msgEl.innerHTML = `
    <div class="message__avatar">${isUser ? "You" : persona.initials}</div>
    <div class="message__bubble">${escapeHtml(content)}</div>
  `;

    chatArea.appendChild(msgEl);
    scrollToBottom();
}

function showTypingIndicator() {
    const persona = PERSONAS[activePersona];
    const el = document.createElement("div");
    el.className = "typing-indicator";
    el.id = "typingIndicator";
    el.innerHTML = `
    <div class="message__avatar">${persona.initials}</div>
    <div class="typing-dots">
      <span></span><span></span><span></span>
    </div>
  `;
    chatArea.appendChild(el);
    scrollToBottom();
}

function hideTypingIndicator() {
    const el = document.getElementById("typingIndicator");
    if (el) el.remove();
}

function showError(msg) {
    // Check if toast already exists
    let toast = document.querySelector(".error-toast");
    if (!toast) {
        toast = document.createElement("div");
        toast.className = "error-toast";
        document.body.appendChild(toast);
    }
    toast.textContent = msg;
    requestAnimationFrame(() => toast.classList.add("visible"));
    setTimeout(() => {
        toast.classList.remove("visible");
        setTimeout(() => toast.remove(), 400);
    }, 4000);
}

function scrollToBottom() {
    requestAnimationFrame(() => {
        chatArea.scrollTop = chatArea.scrollHeight;
    });
}

function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}

// ============================================
// SEND MESSAGE & API CALL
// ============================================
async function sendMessage() {
    const text = messageInput.value.trim();
    if (!text || isLoading) return;

    isLoading = true;
    sendBtn.disabled = true;

    // Clear suggestions after first message
    clearSuggestions();

    // Add user message
    conversationHistory.push({ role: "user", content: text });
    appendMessage("user", text);

    // Clear input
    messageInput.value = "";
    messageInput.style.height = "auto";

    // Show typing
    showTypingIndicator();

    try {
        const res = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                persona: activePersona,
                messages: conversationHistory
            })
        });

        const data = await res.json();

        hideTypingIndicator();

        if (!res.ok) {
            showError(data.error || "Something went wrong. Please try again.");
            // Remove last user message from history since there's no response
            conversationHistory.pop();
        } else {
            const reply = data.reply;
            conversationHistory.push({ role: "assistant", content: reply });
            appendMessage("assistant", reply);
        }
    } catch (err) {
        hideTypingIndicator();
        showError("Network error. Please check your connection and try again.");
        conversationHistory.pop();
    } finally {
        isLoading = false;
        sendBtn.disabled = false;
        messageInput.focus();
    }
}

// ============================================
// BOOT
// ============================================
document.addEventListener("DOMContentLoaded", init);
