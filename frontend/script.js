
const API_URL = "/chat";

const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const messages = document.getElementById("messages");
const chatArea = document.getElementById("chatArea");
const welcomeScreen = document.getElementById("welcomeScreen");

const newChatBtn = document.getElementById("newChatBtn");
const clearBtn = document.getElementById("clearBtn");

let sessionId = localStorage.getItem("nova_session_id");

if (!sessionId) {
    sessionId = crypto.randomUUID();
    localStorage.setItem("nova_session_id", sessionId);
}

let isLoading = false;

function createNewSession() {
    sessionId = crypto.randomUUID();
    localStorage.setItem("nova_session_id", sessionId);
    messages.innerHTML = "";
    welcomeScreen.style.display = "block";
    messageInput.value = "";
    messageInput.focus();
}

function getTime() {
    return new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}

function addMessage(text, sender) {

    welcomeScreen.style.display = "none";

    const message = document.createElement("div");
    message.className = `message ${sender}`;

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent = sender === "user" ? "U" : "✦";

    const content = document.createElement("div");
    content.className = "message-content";

    const name = document.createElement("div");
    name.className = "message-name";
    name.textContent = sender === "user" ? "You" : "Nova AI";

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";
    bubble.textContent = text;

    const time = document.createElement("div");
    time.className = "message-time";
    time.textContent = getTime();

    content.appendChild(name);
    content.appendChild(bubble);
    content.appendChild(time);

    message.appendChild(avatar);
    message.appendChild(content);

    messages.appendChild(message);

    chatArea.scrollTop = chatArea.scrollHeight;
}

function showTyping() {

    const typing = document.createElement("div");
    typing.className = "message";
    typing.id = "typingIndicator";

    typing.innerHTML = `
        <div class="message-avatar">✦</div>
        <div class="message-content">
            <div class="message-name">Nova AI is thinking</div>
            <div class="typing">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    `;

    messages.appendChild(typing);
    chatArea.scrollTop = chatArea.scrollHeight;
}

function removeTyping() {
    const typing = document.getElementById("typingIndicator");

    if (typing) {
        typing.remove();
    }
}

async function sendMessage(customMessage = null) {

    if (isLoading) return;

    const message = (customMessage || messageInput.value).trim();

    if (!message) {
        messageInput.focus();
        return;
    }

    if (message.length > 4000) {
        addMessage("Message is too long. Please shorten it.", "assistant");
        return;
    }

    addMessage(message, "user");

    messageInput.value = "";
    messageInput.style.height = "auto";

    isLoading = true;
    sendBtn.disabled = true;

    showTyping();

    try {

        const response = await fetch(API_URL, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                message: message,
                session_id: sessionId
            })
        });

        const data = await response.json();

        removeTyping();

        if (!response.ok) {
            throw new Error(
                data.detail || "Something went wrong."
            );
        }

        addMessage(data.response, "assistant");

    } catch (error) {

        removeTyping();

        addMessage(
            "Sorry, I couldn't process your request. " +
            error.message +
            " Please try again.",
            "assistant"
        );

    } finally {

        isLoading = false;
        sendBtn.disabled = false;
        messageInput.focus();

    }
}

// Send button
sendBtn.addEventListener("click", () => {
    sendMessage();
});

// Enter to send, Shift + Enter for new line
messageInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }

});

// Auto-resize textarea
messageInput.addEventListener("input", () => {
    messageInput.style.height = "auto";

    messageInput.style.height =
        Math.min(messageInput.scrollHeight, 120) + "px";
});

// New conversation
newChatBtn.addEventListener("click", () => {
    createNewSession();
});

// Clear conversation
clearBtn.addEventListener("click", () => {

    if (messages.children.length === 0) return;

    if (confirm("Start a fresh conversation?")) {
        createNewSession();
    }

});

// Suggested prompts
document.querySelectorAll(".suggestion-card").forEach((card) => {

    card.addEventListener("click", () => {

        const message = card.dataset.message;

        sendMessage(message);

    });

});
