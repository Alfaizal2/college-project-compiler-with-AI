/* ============================================================
   ALGONIMO – AI & Compiler Logic (Merged)
============================================================ */

document.addEventListener("DOMContentLoaded", () => {
    initParticles();
    initAI();
    initCompiler();
    initResizer();
    initCollaboration();
    initCommandPalette();
    console.log("🚀 ALGONIMO Pro: All systems initialized.");
});

let socket;
const projectId = "default-project"; // For demo simplicity

function initCollaboration() {
    socket = io();
    socket.emit('join-project', projectId);

    socket.on('code-update', (data) => {
        if (window.editorInstance && !data.fromSelf) {
            const f = getActiveFile();
            f._isUpdatingExternally = true;

            // Apply external change
            const model = window.editorInstance.getModel();
            if (model) {
                model.applyEdits([{
                    range: new monaco.Range(
                        data.range.startLineNumber,
                        data.range.startColumn,
                        data.range.endLineNumber,
                        data.range.endColumn
                    ),
                    text: data.text
                }]);
            }
            f._isUpdatingExternally = false;
        }
    });

    socket.on('cursor-update', (data) => {
        // Optional: show other user's cursor
        console.log("Other user cursor moved:", data);
    });
}

/* ============================================================
   PARTICLE SYSTEM
============================================================ */
/* ============================================================
   PARTICLE SYSTEM (Advanced Constellation Network)
============================================================ */
function initParticles() {
    const canvas = document.getElementById('particleCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let w, h;
    let particles = [];
    const config = {
        particleCount: 100,
        connectionRadius: 120,
        mouseRadius: 180,
        baseColor: { r: 0, g: 234, b: 255 }, // Cyan
        baseSpeed: 0.6
    };

    let mouse = { x: null, y: null };

    // Resize
    function resize() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
        // Adjust count based on screen size
        config.particleCount = Math.floor((w * h) / 12000);
        init();
    }

    class Particle {
        constructor() {
            this.x = Math.random() * w;
            this.y = Math.random() * h;
            this.vx = (Math.random() - 0.5) * config.baseSpeed;
            this.vy = (Math.random() - 0.5) * config.baseSpeed;
            this.size = Math.random() * 2 + 1; // Bigger particles
            this.alpha = Math.random() * 0.5 + 0.3; // Visible alpha
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Bounce off edges
            if (this.x < 0 || this.x > w) this.vx *= -1;
            if (this.y < 0 || this.y > h) this.vy *= -1;

            // Mouse interaction
            if (mouse.x != null) {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < config.mouseRadius) {
                    const forceDirectionX = dx / distance;
                    const forceDirectionY = dy / distance;
                    const force = (config.mouseRadius - distance) / config.mouseRadius;
                    const directionX = forceDirectionX * force * 2;
                    const directionY = forceDirectionY * force * 2;
                    this.x -= directionX;
                    this.y -= directionY;
                }
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${config.baseColor.r}, ${config.baseColor.g}, ${config.baseColor.b}, ${this.alpha})`;
            // Add Glow
            ctx.shadowBlur = 8;
            ctx.shadowColor = `rgba(${config.baseColor.r}, ${config.baseColor.g}, ${config.baseColor.b}, 0.8)`;
            ctx.fill();
            ctx.shadowBlur = 0; // Reset for lines
        }
    }

    function init() {
        particles = [];
        for (let i = 0; i < config.particleCount; i++) {
            particles.push(new Particle());
        }
    }

    function animate() {
        ctx.clearRect(0, 0, w, h);

        // Update and draw particles
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();

            // Connect lines
            for (let j = i; j < particles.length; j++) {
                let dx = particles[i].x - particles[j].x;
                let dy = particles[i].y - particles[j].y;
                let distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < config.connectionRadius) {
                    ctx.beginPath();
                    // Line opacity based on distance
                    let opacity = 1 - (distance / config.connectionRadius);
                    ctx.strokeStyle = `rgba(${config.baseColor.r}, ${config.baseColor.g}, ${config.baseColor.b}, ${opacity * 0.4})`;
                    ctx.lineWidth = 1;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animate);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.x;
        mouse.y = e.y;
    });
    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    });

    resize();
    animate();
}

/* ============================================================
   AI CHAT MODULE
============================================================ */
/* ============================================================
   AI MENTOR LOGIC (Pro Version)
============================================================ */
let chatHistory = [];
let ttsUtterance = null;
let isSpeaking = false;
let isPaused = false;

function initAI() {
    const form = document.getElementById("chatForm");
    const input = document.getElementById("userInput");
    const chatBox = document.getElementById("chatBox");

    // Pro Toolbar
    const clearBtn = document.getElementById("clearChatBtn");
    const saveBtn = document.getElementById("downloadChatBtn");
    const stopTTSBtn = document.getElementById("stopTTSBtn");

    if (clearBtn) {
        clearBtn.addEventListener("click", () => {
            // Instant clear for better UX (or add custom modal later)
            chatBox.innerHTML = '';
            chatHistory = [];
            stopTTS();

            // Restore professional welcome
            const welcomeDiv = document.createElement("div");
            welcomeDiv.className = "message bot";
            welcomeDiv.innerHTML = `
              <div class="bubble">
                <div style="font-weight:800; margin-bottom:5px;">👋 Ready to Code!</div>
                <p>I've cleared our history. What's our next task?</p>
              </div>`;
            chatBox.appendChild(welcomeDiv);
        });
    }

    if (saveBtn) {
        saveBtn.addEventListener("click", () => {
            const content = chatHistory.map(m => `[${m.role.toUpperCase()}]: ${m.content}`).join('\n\n');
            const blob = new Blob([content], { type: 'text/plain' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `Algonimo_Mentor_Session_${Date.now()}.txt`;
            a.click();
        });
    }

    // TTS Control Button (Stop/Pause behavior)
    if (stopTTSBtn) {
        stopTTSBtn.addEventListener("click", () => {
            stopTTS();
        });
    }

    // Speech to Text
    const voiceBtn = document.getElementById("voiceBtn");
    if (voiceBtn) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = false;
            recognition.lang = 'en-US';

            recognition.onstart = () => {
                voiceBtn.style.color = "var(--bad)";
                voiceBtn.classList.add("recording");
                input.placeholder = "Listening...";
            };

            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                input.value = transcript;
            };

            recognition.onerror = () => {
                stopRecording();
            };

            recognition.onend = () => {
                stopRecording();
            };

            const stopRecording = () => {
                voiceBtn.style.color = "var(--muted)";
                voiceBtn.classList.remove("recording");
                input.placeholder = "Ask AI...";
            };

            voiceBtn.addEventListener("click", () => {
                if (voiceBtn.classList.contains("recording")) {
                    recognition.stop();
                } else {
                    recognition.start();
                }
            });
        } else {
            voiceBtn.style.display = "none";
        }
    }

    if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const text = input.value.trim();
            if (!text) return;

            addMessage("user", text);
            input.value = "";
            chatHistory.push({ role: "user", content: text });

            // Show Typing
            const typingId = "typing-" + Date.now();
            showTyping(typingId);

            try {
                // Create abort controller for timeout
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

                const response = await fetch('/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        messages: chatHistory,
                        model: 'grok-2',
                        stream: false
                    }),
                    signal: controller.signal
                });

                clearTimeout(timeoutId);
                removeTyping(typingId);

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({ error: "Mentor connection issue." }));
                    throw new Error(errorData.error || `Server error: ${response.status}`);
                }

                const data = await response.json().catch(() => {
                    throw new Error("Invalid response format from server");
                });

                const reply = data.reply || data.choices?.[0]?.message?.content || "No reply";

                addMessage("bot", reply);
                chatHistory.push({ role: "assistant", content: reply });

            } catch (err) {
                removeTyping(typingId);
                let errorMsg = err.message;
                if (err.name === 'AbortError') {
                    errorMsg = "Request timeout - server took too long to respond";
                } else if (err instanceof TypeError) {
                    errorMsg = "Network error - cannot reach server";
                }
                addMessage("bot", "⚠️ Connection Error: " + errorMsg);
            }
        });
    }

    // Proactive Error Notification
    window.aiMentorNotifyError = (error, code) => {
        const id = "fix-btn-" + Date.now();
        const msg = `I noticed a compilation error: "${error}". Would you like me to analyze and fix your code?`;

        const chatBox = document.getElementById("chatBox");
        const div = document.createElement("div");
        div.className = "message bot";

        const bubble = document.createElement("div");
        bubble.className = "bubble breathe";
        bubble.innerHTML = `
            <div style="color:var(--bad); font-weight:700; margin-bottom:8px;">🚨 Error Detected</div>
            <p>${msg}</p>
            <div style="margin-top:10px;">
                <button class="msg-btn primary-btn" onclick="handleAIFixClick('${id}')" id="${id}">✨ Auto-Correct Code</button>
            </div>
        `;

        div.appendChild(bubble);
        chatBox.appendChild(div);
        chatBox.scrollTop = chatBox.scrollHeight;
    };

    window.handleAIFixClick = async (btnId) => {
        const btn = document.getElementById(btnId);
        if (!btn) return;

        btn.disabled = true;
        btn.textContent = "⌛ Analyzing...";

        // This effectively calls the same logic as Magic Fix but from sidebar
        const magicFixBtn = document.getElementById("magicFixBtn");
        if (magicFixBtn) {
            await askAIMagicFix();
            btn.textContent = "✅ Fix Applied";
            btn.classList.add("success");
        }
    };
}

// AI CODELENS (Function analyzer)
function scanForCodeLens() {
    if (!window.editorInstance || !window.monacoInstance) return;
    const model = window.editorInstance.getModel();
    const content = model.getValue();
    const lines = content.split('\n');
    let decorations = [];

    lines.forEach((line, i) => {
        if (line.includes('function ') || line.includes('def ') || line.includes('async ')) {
            decorations.push({
                range: new monaco.Range(i + 1, 1, i + 1, 1),
                options: {
                    isWholeLine: false,
                    after: {
                        content: ' ✨ AI: Explain | Refactor',
                        inlineClassName: 'codelens-hint'
                    }
                }
            });
        }
    });

    window._codeLensDecorations = window.editorInstance.deltaDecorations(window._codeLensDecorations || [], decorations);
}

function handleCodeLensAction(line, text) {
    const isExplain = text.includes('Explain');
    const content = window.editorInstance.getModel().getLineContent(line);

    // Auto-fill AI input
    const input = document.getElementById("userInput");
    if (isExplain) {
        input.value = `Please explain this function starting at line ${line}: "${content.trim()}"`;
    } else {
        input.value = `Can you refactor this code at line ${line}? "${content.trim()}"`;
    }
    document.getElementById("chatForm").dispatchEvent(new Event('submit'));
}

/* UI HELPERS */
function showTyping(id) {
    const chatBox = document.getElementById("chatBox");
    const div = document.createElement("div");
    div.id = id;
    div.className = "message bot";
    div.innerHTML = `<div class="bubble"><div class="typing-dots"><span></span><span></span><span></span></div></div>`;
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function removeTyping(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

function addMessage(role, text) {
    const chatBox = document.getElementById("chatBox");
    const div = document.createElement("div");
    div.className = `message ${role}`;

    const bubble = document.createElement("div");
    bubble.className = "bubble";

    if (role === 'bot') {
        // Use Type Effect
        typeReply(text, bubble);
    } else {
        bubble.textContent = text;
    }

    div.appendChild(bubble);
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
}

/* TYPING EFFECT */
function typeReply(text, bubble) {
    bubble.innerHTML = ''; // Start empty

    // 1. Format the content first (handle code blocks)
    // We can't type HTML tags easily one by one.
    // Enhanced approach: Type raw text, but if it detects a code block, dump it at once?
    // Or just simple fade-in.
    // User asked for "smooth and professional".
    // Let's go with: Render fully, but animate opacity.

    const formatted = formatAIText(text);
    bubble.innerHTML = formatted;
    bubble.style.opacity = 0;
    bubble.style.transform = "translateY(10px)";
    bubble.style.transition = "opacity 0.5s ease, transform 0.5s ease";

    // Trigger animation
    requestAnimationFrame(() => {
        bubble.style.opacity = 1;
        bubble.style.transform = "translateY(0)";
    });

    // Add Actions (Read Aloud)
    const actions = document.createElement("div");
    actions.className = "msg-actions";
    actions.style.top = "-25px";

    const readBtn = document.createElement("button");
    readBtn.className = "msg-btn";
    readBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
    readBtn.title = "Read Aloud";
    readBtn.onclick = () => speakText(text);

    actions.appendChild(readBtn);
    bubble.appendChild(actions);
}

/* FORMATTING & FEATURES */
function formatAIText(text) {
    // 1. Code Blocks with "Type" Button
    return text.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
        const id = "code-" + Math.random().toString(36).substr(2, 9);
        const escaped = code.replace(/</g, "&lt;").replace(/>/g, "&gt;");

        return `
          <div class="code-wrapper">
             <div class="code-header">
                <span>${lang || 'Code'}</span>
                <div style="display:flex; gap:5px;">
                   <button class="msg-btn" id="btn-copy-${id}" onclick="copyCode('${id}')">📋 Copy</button>
                   <button class="msg-btn primary-btn" onclick="insertCodeToEditor('${id}')">💻 Type</button>
                </div>
             </div>
             <pre><code id="${id}" class="language-${lang || 'text'}">${escaped}</code></pre>
          </div>
        `;
    })
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\n/g, '<br>');
}

/* GLOBAL HELPERS */
window.insertCodeToEditor = (elementId) => {
    const el = document.getElementById(elementId);
    if (!el || !window.editorInstance) {
        alert("Editor not ready or code not found.");
        return;
    }

    const code = el.innerText;

    if (confirm("Inject this code into your editor?\n\n(I will also explain it to you afterwards!)")) {
        // Insert at cursor
        const selection = window.editorInstance.getSelection();
        const op = {
            range: selection,
            text: code,
            forceMoveMarkers: true
        };
        window.editorInstance.executeEdits("ai-injector", [op]);
        window.editorInstance.focus();

        /* ... explanation logic ... */

        // Add "User" message (visual only or functional?) -> "Please explain this code."
        addMessage("user", "Please explain the code you just inserted.");
        chatHistory.push({ role: "user", content: "Please explain the code you just provided and inserted into my editor." });

        const typingId = "typing-auto-" + Date.now();
        showTyping(typingId);

        // Fetch explanation with timeout
        (async () => {
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 15000);

                const res = await fetch('/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        messages: chatHistory,
                        model: 'grok-2',
                        stream: false
                    }),
                    signal: controller.signal
                });

                clearTimeout(timeoutId);

                if (!res.ok) throw new Error(`Server error ${res.status}`);
                const data = await res.json().catch(() => { throw new Error("Invalid response format"); });

                removeTyping(typingId);
                const reply = data.reply || data.choices?.[0]?.message?.content || "Done.";
                addMessage("bot", reply);
                chatHistory.push({ role: "assistant", content: reply });
            } catch (err) {
                removeTyping(typingId);
                let errorMsg = err.message;
                if (err.name === 'AbortError') {
                    errorMsg = "Request timeout";
                } else if (err instanceof TypeError) {
                    errorMsg = "Network error";
                }
                addMessage("bot", "⚠️ Could not fetch explanation: " + errorMsg);
            }
        })();
    }
};

window.copyCode = (id) => {
    const el = document.getElementById(id);
    const btn = document.getElementById(`btn-copy-${id}`);
    if (el) {
        navigator.clipboard.writeText(el.innerText).then(() => {
            if (btn) {
                btn.innerHTML = "✅ Copied";
                setTimeout(() => btn.innerHTML = "📋 Copy", 2000);
            }
        }).catch(err => {
            console.error("Copy failed", err);
            alert("Copy failed: " + err);
        });
    }
};

/* TTS LOGIC (Pause/Resume Impl) */
function speakText(text) {
    // If currently paused, just resume
    if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        updateTTSButton("playing");
        return;
    }
    // If speaking, pause it
    if (window.speechSynthesis.speaking) {
        window.speechSynthesis.pause();
        updateTTSButton("paused");
        return;
    }

    // New utterance
    window.speechSynthesis.cancel();

    // Clean text
    const clean = text.replace(/```[\s\S]*?```/g, " [Code Block] ").replace(/<[^>]*>/g, "");

    ttsUtterance = new SpeechSynthesisUtterance(clean);
    ttsUtterance.rate = 1.0;

    ttsUtterance.onstart = () => {
        isSpeaking = true;
        updateTTSButton("playing");
    };

    ttsUtterance.onend = () => {
        isSpeaking = false;
        isPaused = false;
        updateTTSButton("stopped");
    };

    ttsUtterance.onerror = () => {
        updateTTSButton("stopped");
    };

    window.speechSynthesis.speak(ttsUtterance);
}

function stopTTS() {
    window.speechSynthesis.cancel();
    isSpeaking = false;
    isPaused = false;
    updateTTSButton("stopped");
}

function updateTTSButton(state) {
    const btn = document.getElementById("stopTTSBtn");
    if (!btn) return;

    if (state === "stopped") {
        btn.style.display = "none";
    } else if (state === "playing") {
        btn.style.display = "inline-block";
        btn.innerHTML = '<i class="fa-solid fa-circle-pause"></i>';
        btn.title = "Pause Reading";
        btn.style.color = "var(--warn)";
    } else if (state === "paused") {
        btn.style.display = "inline-block";
        btn.innerHTML = '<i class="fa-solid fa-circle-play"></i>';
        btn.title = "Resume Reading";
        btn.style.color = "var(--good)";
    }
}

/* ============================================================
   COMPILER MODULE
============================================================ */
function initCompiler() {
    const languageMap = { c: 50, cpp: 54, java: 62, python: 71, javascript: 63, csharp: 51, go: 60, php: 68, ruby: 72, rust: 73, typescript: 74, swift: 83, kotlin: 78 };

    const defaultTemplates = {
        c: `#include <stdio.h>\n\nint main() {\n    printf("Hello World\\n");\n    return 0;\n}\n`,
        cpp: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello World" << endl;\n    return 0;\n}\n`,
        java: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello World");\n    }\n}\n`,
        python: `print("Hello World")\n`,
        javascript: `console.log("Hello World");\n`,
        csharp: `using System;\nclass Program {\n    static void Main() {\n        Console.WriteLine("Hello World");\n    }\n}\n`,
        go: `package main\nimport "fmt"\nfunc main() {\n    fmt.Println("Hello World")\n}\n`,
        php: `<?php\necho "Hello World";\n`,
        ruby: `puts "Hello World"`,
        rust: `fn main() {\n    println!("Hello World");\n}\n`,
        typescript: `console.log("Hello World");\n`,
        swift: `print("Hello World")\n`,
        kotlin: `fun main() {\n    println("Hello World")\n}\n`
    };

    /* STATE */
    const STORAGE_KEY = "algonimo_project";
    let monacoInstance = null;
    let editor = null;
    let project = loadProject() || createDefaultProject();
    // Ensure we have at least one file if something corrupted
    if (!project.files || project.files.length === 0) project = createDefaultProject();

    let activeFileId = project.files[0].id;
    let isRunning = false;
    let isLive = false;
    let runTimeout = null;

    // Debug State
    let debugActive = false;
    let debugSteps = [];
    let debugIndex = 0;

    /* DOM */
    const runBtn = document.getElementById("runBtn");
    const stopBtn = document.getElementById("stopBtn");
    const themeBtn = document.getElementById("themeBtn");
    const newFileBtn = document.getElementById("newFileBtn");
    const renameFileBtn = document.getElementById("renameFileBtn");
    const deleteFileBtn = document.getElementById("deleteFileBtn");
    const saveBtn = document.getElementById("saveBtn");
    const downloadProjectBtn = document.getElementById("downloadProjectBtn");
    const terminalThemeBtn = document.getElementById("terminalThemeBtn");
    const magicFixBtn = document.getElementById("magicFixBtn");
    const fileList = document.getElementById("fileList");
    // Removed tabsEl
    const liveBtn = document.getElementById("liveBtn");
    const activeFileName = document.getElementById("activeFileName");
    const closeFileBtn = document.getElementById("closeFileBtn");
    const detectedLang = document.getElementById("detectedLang");
    const fileSearch = document.getElementById("fileSearch");

    // MODAL DOM
    const fileModal = document.getElementById("fileModal");
    const modalTitle = document.getElementById("modalTitle");
    const modalFileName = document.getElementById("modalFileName");
    const modalLangSelect = document.getElementById("modalLangSelect");
    const modalCancelBtn = document.getElementById("modalCancelBtn");
    const modalConfirmBtn = document.getElementById("modalConfirmBtn");

    let currentModalMode = "new"; // 'new' | 'rename'
    const stdout = document.getElementById("stdout");
    const stderr = document.getElementById("stderr");
    const stdin = document.getElementById("stdin");
    // Removed languageSelect

    // Debug DOM

    // Debug DOM
    const debugToggleBtn = document.getElementById("debugToggleBtn");
    const debugStepBtn = document.getElementById("debugStepBtn");
    const debugStopBtn = document.getElementById("debugStopBtn");
    const debugPanel = document.getElementById("debugPanel");
    const debugInfo = document.getElementById("debugInfo");

    /* INIT */
    // Removed populateLanguageSelect
    renderExplorer();
    // Removed renderTabs — using single header now
    if (fileSearch) {
        fileSearch.addEventListener("input", () => renderExplorer());
    }
    if (closeFileBtn) {
        closeFileBtn.addEventListener("click", () => {
            // Close logic: if closing active, try to go to next, or empty
            // For now, logic: "Cancel" / Close active
            if (project.files.length > 1) {
                const idx = project.files.findIndex(f => f.id === activeFileId);
                project.files.splice(idx, 1);
                activeFileId = project.files[Math.max(0, idx - 1)].id;
                setActiveFile(activeFileId);
                persistProject();
            } else {
                alert("Cannot close the last file.");
            }
        });
    }

    // Modal Events
    if (modalCancelBtn) modalCancelBtn.onclick = hideModal;
    if (modalConfirmBtn) modalConfirmBtn.onclick = handleModalConfirm;

    if (modalFileName) {
        modalFileName.addEventListener("input", () => {
            const ext = modalFileName.value.split('.').pop();
            const guess = guessLang(modalFileName.value);
            // If user typed a known extension, change select
            if (ext && guess && modalFileName.value.includes('.')) {
                modalLangSelect.value = guess;
            }
        });
    }

    if (modalLangSelect) {
        modalLangSelect.addEventListener("change", () => {
            // If user picks language, replace extension
            const lang = modalLangSelect.value;
            const extMap = { python: 'py', c: 'c', cpp: 'cpp', java: 'java', javascript: 'js', csharp: 'cs', go: 'go', php: 'php', ruby: 'rb', rust: 'rs', typescript: 'ts', swift: 'swift', kotlin: 'kt' };

            let currentName = modalFileName.value;
            if (currentName.includes('.')) {
                currentName = currentName.substring(0, currentName.lastIndexOf('.'));
            } else if (currentName === "") {
                currentName = "untitled";
            }
            modalFileName.value = `${currentName}.${extMap[lang] || 'txt'}`;
        });
    }

    // Monaco Loader
    require(["vs/editor/editor.main"], () => {
        monacoInstance = monaco;
        // Theme
        const isLight = !!project.lightTheme;
        // We don't change body class because global theme is dark. 
        // We only toggle monaco theme.
        monacoInstance.editor.setTheme(isLight ? "vs" : "vs-dark");

        // Create models
        project.files.forEach(f => {
            if (!f._model) {
                f._model = monacoInstance.editor.createModel(f.content, languageToMonaco(f.language), monaco.Uri.parse(`inmemory:///${f.name}`));
            }
        });

        editor = monacoInstance.editor.create(document.getElementById("editor"), {
            model: getActiveFile()._model,
            automaticLayout: true,
            fontSize: 14,
            minimap: { enabled: true },
            scrollBeyondLastLine: false,
            tabSize: 2,
            glyphMargin: true // for breakpoints
        });

        // Expose to Global for AI Injector
        window.editorInstance = editor;
        window.monacoInstance = monacoInstance;

        editor.onDidChangeModelContent((e) => {
            const f = getActiveFile();
            f.content = f._model.getValue();
            setTimeout(persistProject, 500);
            scanForCodeLens();

            // Socket sync
            if (socket && !f._isUpdatingExternally) {
                e.changes.forEach(change => {
                    socket.emit('code-change', {
                        projectId,
                        range: change.range,
                        text: change.text
                    });
                });
            }

            if (isLive) debouncedRun();
        });

        // Toggle breakpoints

        // Toggle breakpoints
        editor.onMouseDown((e) => {
            if (e.target.type === monacoInstance.editor.MouseTargetType.GUTTER_GLYPH_MARGIN) {
                const line = e.target.position.lineNumber;
                toggleBreakpoint(line);
            }
            if (e.target.element && e.target.element.classList.contains('codelens-hint')) {
                const line = e.target.position.lineNumber;
                handleCodeLensAction(line, e.target.element.innerText);
            }
        });

        setActiveFile(activeFileId, { refreshEditor: true });
    });

    /* HANDLERS */
    runBtn.addEventListener("click", run);
    themeBtn.addEventListener("click", toggleTheme);
    newFileBtn.addEventListener("click", () => openModal('new'));
    renameFileBtn.addEventListener("click", () => openModal('rename'));
    deleteFileBtn.addEventListener("click", deleteFile);
    saveBtn.addEventListener("click", () => { persistProject(); logOut("💾 Saved."); });
    if (downloadProjectBtn) downloadProjectBtn.addEventListener("click", downloadProjectZip);
    // Removed languageSelect listener

    // Debug Handlers
    if (debugToggleBtn) debugToggleBtn.addEventListener("click", toggleDebugMode);
    if (debugStepBtn) debugStepBtn.addEventListener("click", stepDebug);
    if (debugStopBtn) debugStopBtn.addEventListener("click", stopDebugging);

    if (terminalThemeBtn) terminalThemeBtn.addEventListener("click", toggleTerminalTheme);
    if (magicFixBtn) magicFixBtn.addEventListener("click", askAIMagicFix);

    if (liveBtn) {
        liveBtn.addEventListener("click", () => {
            isLive = !isLive;
            liveBtn.classList.toggle("active", isLive);
            if (isLive) run();
        });
    }

    if (stdin) {
        stdin.addEventListener("input", () => {
            if (isLive) debouncedRun();
            persistProject();
        });
    }

    /* Terminal Tabs */
    document.querySelectorAll('.t-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.target;
            document.querySelectorAll('.t-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.t-pane').forEach(p => p.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById(`${target}-pane`).classList.add('active');
        });
    });

    /* FUNCTIONS */
    function loadProject() {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            return stored ? JSON.parse(stored) : null;
        } catch (e) {
            console.warn("Failed to parse stored project:", e);
            return null;
        }
    }
    function createDefaultProject() {
        // Create a file for every supported language in defaultTemplates
        const files = [
            { id: "1", name: "main.py", language: "python" },
            { id: "2", name: "main.c", language: "c" },
            { id: "3", name: "main.cpp", language: "cpp" },
            { id: "4", name: "Main.java", language: "java" },
            { id: "5", name: "index.js", language: "javascript" },
            { id: "6", name: "Program.cs", language: "csharp" },
            { id: "7", name: "main.go", language: "go" },
            { id: "8", name: "index.php", language: "php" },
            { id: "9", name: "main.rb", language: "ruby" },
            { id: "10", name: "main.rs", language: "rust" },
            { id: "11", name: "main.ts", language: "typescript" },
            { id: "12", name: "main.swift", language: "swift" },
            { id: "13", name: "Main.kt", language: "kotlin" }
        ].map(f => ({ ...f, content: defaultTemplates[f.language] || "" }));

        return {
            files,
            stdin: "",
            lightTheme: false
        };
    }
    function persistProject() {
        try {
            const data = {
                files: project.files.map(f => ({ id: f.id, name: f.name, language: f.language, content: f.content })),
                stdin: stdin.value,
                lightTheme: project.lightTheme
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            console.warn("Failed to persist project:", e);
        }
    }
    function getActiveFile() { return project.files.find(f => f.id === activeFileId) || project.files[0]; }

    function setActiveFile(id, { refreshEditor = false } = {}) {
        activeFileId = id;
        renderExplorer();

        const f = getActiveFile();

        // Update Single Header
        activeFileName.textContent = f.name;
        detectedLang.textContent = f.language.toUpperCase();

        if (editor && monacoInstance) {
            editor.setModel(f._model);
            monaco.editor.setModelLanguage(f._model, languageToMonaco(f.language));
            scanForCodeLens();
        }
    }

    function renderExplorer() {
        const query = (fileSearch ? fileSearch.value : "").toLowerCase();
        fileList.innerHTML = "";

        project.files.forEach(f => {
            if (query && !f.name.toLowerCase().includes(query)) return;

            const li = document.createElement("li");
            li.className = f.id === activeFileId ? "active" : "";
            li.innerHTML = `<span>${f.name}</span> <span class="badge">${f.language}</span>`;
            li.onclick = () => setActiveFile(f.id);
            fileList.appendChild(li);
        });
    }

    // renderTabs removed

    // newFile and renameFile replaced by modal logic

    /* MODAL LOGIC */
    function openModal(mode) {
        currentModalMode = mode;
        fileModal.classList.remove("hidden");

        // Populate Languages
        const langs = Object.keys(defaultTemplates);
        modalLangSelect.innerHTML = langs.map(l => `<option value="${l}">${l.toUpperCase()}</option>`).join("");

        if (mode === 'new') {
            modalTitle.textContent = "New File";
            modalFileName.value = "untitled.py";
            modalLangSelect.value = "python";
        } else {
            modalTitle.textContent = "Rename File";
            const f = getActiveFile();
            modalFileName.value = f.name;
            modalLangSelect.value = f.language;
        }
        modalFileName.focus();
    }

    function hideModal() {
        fileModal.classList.add("hidden");
    }

    function handleModalConfirm() {
        const name = modalFileName.value.trim();
        const lang = modalLangSelect.value;
        if (!name) return alert("Enter a file name.");

        if (currentModalMode === 'new') {
            // Check dupe
            /* if(project.files.some(f=>f.name===name)) return alert("File exists!"); */

            const id = Math.random().toString(36).slice(2);
            const content = defaultTemplates[lang] || "";
            const f = { id, name, language: lang, content };
            project.files.push(f);

            if (monacoInstance) {
                f._model = monacoInstance.editor.createModel(content, languageToMonaco(lang), monaco.Uri.parse(`inmemory:///${name}`));
            }
            setActiveFile(id);
        } else {
            // Rename
            const f = getActiveFile();
            f.name = name;
            f.language = lang;
            if (editor) monaco.editor.setModelLanguage(f._model, languageToMonaco(lang));
            setActiveFile(f.id);
        }

        renderExplorer();
        persistProject();
        hideModal();
    }

    function deleteFile() {
        if (project.files.length <= 1) return alert("Cannot delete last file.");
        if (!confirm("Delete?")) return;
        const idx = project.files.findIndex(f => f.id === activeFileId);
        project.files.splice(idx, 1);
        activeFileId = project.files[0].id;
        setActiveFile(activeFileId);
        persistProject();
    }

    // Removed changeActiveLanguage as dropdown is gone

    async function run() {
        if (isRunning) return;
        const f = getActiveFile();
        const langId = languageMap[f.language];
        if (!langId) return logErr("Language not supported for running.");

        isRunning = true;
        runBtn.disabled = true;
        stopBtn.disabled = false;

        // Auto-switch to Output tab
        const outputTab = document.querySelector('.t-tab[data-target="stdout"]');
        if (outputTab) outputTab.click();

        stdout.textContent = "⏳ Executing...";
        stderr.textContent = "";

        try {
            // Create timeout controller (30 seconds for compilation)
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 30000);

            const res = await fetch('/api/run', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    source_code: btoa(unescape(encodeURIComponent(f.content))),
                    language_id: langId,
                    stdin: btoa(unescape(encodeURIComponent(stdin.value)))
                }),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.error || "Execution failed.");
            }
            const result = await res.json().catch(() => { throw new Error("Invalid response format."); });

            const decode = (str) => {
                if (!str) return "";
                try { return decodeURIComponent(escape(atob(str))); } catch (e) { return str; }
            };

            const out = decode(result.stdout || "");
            const err = decode(result.stderr || result.compile_output || "");

            stdout.textContent = out;
            stderr.textContent = err;

            if (stderr.textContent) {
                magicFixBtn.style.display = "inline-block";
                // Auto-switch to Error tab if there's an error and not in Live mode (too jumpy in Live)
                if (!isLive) {
                    const errTab = document.querySelector('.t-tab[data-target="stderr"]');
                    if (errTab) errTab.click();
                }
                if (window.aiMentorNotifyError) window.aiMentorNotifyError(stderr.textContent, f.content);
            }
            else magicFixBtn.style.display = "none";

            if (!out && !err) stdout.textContent = "✅ Done (No Output)";
        } catch (e) {
            let errorMsg = e.message;
            if (e.name === 'AbortError') {
                errorMsg = "Compilation timeout - code took too long to execute.";
            } else if (e instanceof TypeError) {
                errorMsg = "Network error - check your connection.";
            }
            logErr("⚠️ " + errorMsg);
            if (window.aiMentorNotifyError) window.aiMentorNotifyError(errorMsg, f.content);
        }
        finally {
            isRunning = false;
            runBtn.disabled = false;
            stopBtn.disabled = true;
        }
    }

    function toggleTheme() {
        project.lightTheme = !project.lightTheme;
        if (editor) monacoInstance.editor.setTheme(project.lightTheme ? "vs" : "vs-dark");
        persistProject();
    }

    let currentTermTheme = 0; // 0: default, 1: matrix, 2: ubuntu
    function toggleTerminalTheme() {
        const body = document.body;
        body.classList.remove('term-matrix', 'term-ubuntu');
        currentTermTheme = (currentTermTheme + 1) % 3;
        if (currentTermTheme === 1) body.classList.add('term-matrix');
        if (currentTermTheme === 2) body.classList.add('term-ubuntu');
    }

    async function askAIMagicFix() {
        const errorText = stderr.textContent;
        if (!errorText) return;

        magicFixBtn.disabled = true;
        magicFixBtn.textContent = "⏳ Fixing...";

        const prompt = `I have a compilation error in my ${getActiveFile().language} code.\n\nCODE:\n${getActiveFile().content}\n\nERROR:\n${errorText}\n\nPlease provide only the corrected code block in markdown format.`;

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: [{ role: "user", content: prompt }],
                    model: 'grok-2'
                })
            });
            const data = await res.json();
            const reply = data.choices?.[0]?.message?.content || "";

            // Extract code block
            const match = reply.match(/```(?:\w+)?\n([\s\S]*?)```/);
            if (match) {
                const newCode = match[1];
                if (socket) {
                    // Sync the fix to others
                    socket.emit('code-change', {
                        projectId,
                        range: { startLineNumber: 1, startColumn: 1, endLineNumber: 9999, endColumn: 1 },
                        text: newCode
                    });
                }
                getActiveFile().content = newCode;
                getActiveFile()._model.setValue(newCode);
                persistProject();
                logOut("✨ Auto-Correct Applied. Try running again!");
                stderr.textContent = "";
                magicFixBtn.style.display = "none";
            } else {
                alert("AI couldn't generate a clean fix. Check the chat for details.");
            }
        } catch (e) {
            alert("AI Fix failed: " + e.message);
        } finally {
            magicFixBtn.disabled = false;
            magicFixBtn.textContent = "✨ Magic Fix";
        }
    }
    window.askAIMagicFix = askAIMagicFix; // Make it global for handleAIFixClick

    async function downloadProjectZip() {
        const files = project.files.map(f => ({ name: f.name, content: f.content }));
        const blob = await makeZip(files);
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "algonimo-project.zip";
        document.body.appendChild(a);
        a.click();
        URL.revokeObjectURL(url);
        a.remove();
    }

    /* DEBUG LOGIC */
    function toggleDebugMode() {
        debugActive = !debugActive;
        if (debugActive) {
            debugToggleBtn.classList.add("active-debug"); // add a visual class if you have one
            debugPanel.style.display = "block";
            debugStepBtn.disabled = false;
            debugStopBtn.disabled = false;

            // Build pseudo-steps from lines
            const lines = editor.getValue().split("\n");
            debugSteps = lines.map((l, i) => ({ line: i + 1, code: l }));
            debugIndex = 0;

            logOut("🐞 Debug Mode: Active\nReady to step.");
            highlightDebugLine(debugSteps[0].line);
        } else {
            stopDebugging();
        }
    }

    function stopDebugging() {
        debugActive = false;
        debugToggleBtn.classList.remove("active-debug");
        debugPanel.style.display = "none";
        debugStepBtn.disabled = true;
        debugStopBtn.disabled = true;
        if (editor) {
            // clear decorations
            const model = editor.getModel();
            if (model) editor.deltaDecorations(editor.getModel().getAllDecorations().filter(d => d.options && d.options.className === "debug-line").map(d => d.id), []);
        }
        logOut("🐞 Debug Mode: Stopped");
    }

    function stepDebug() {
        if (!debugActive || debugIndex >= debugSteps.length) return;

        const step = debugSteps[debugIndex];
        debugInfo.textContent = `Line ${step.line}: ${step.code.trim()}\n(Simulated State)`;
        highlightDebugLine(step.line);

        // AI TRACE CHANCE
        if (debugIndex % 3 === 0) {
            askAIVariableTrace(step.line, step.code);
        }

        debugIndex++;
        if (debugIndex >= debugSteps.length) {
            debugInfo.textContent += "\nEnd of program.";
        }
    }

    async function askAIVariableTrace(lineNo, lineCode) {
        if (debugInfo.textContent.includes("Tracing...")) return;
        debugInfo.textContent += "\n✨ AI Tracing...";

        try {
            const prompt = `Code:\n${editor.getValue()}\n\nExecution is at line ${lineNo}: "${lineCode.trim()}".\nWhat are the likely values of local variables here? (Short answer)`;
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: [{ role: "user", content: prompt }],
                    model: 'grok-2'
                })
            });
            const data = await res.json();
            const trace = data.choices?.[0]?.message?.content || "No state detected.";
            debugInfo.textContent = debugInfo.textContent.replace("✨ AI Tracing...", `✨ AI Trace: ${trace}`);
        } catch (e) {
            debugInfo.textContent = debugInfo.textContent.replace("✨ AI Tracing...", "Trace failed.");
        }
    }

    let currentDebugDecorations = [];
    function highlightDebugLine(lineNo) {
        if (!editor) return;
        currentDebugDecorations = editor.deltaDecorations(currentDebugDecorations, [
            {
                range: new monacoInstance.Range(lineNo, 1, lineNo, 1),
                options: {
                    isWholeLine: true,
                    className: 'debug-line'
                }
            }
        ]);
        editor.revealLineInCenter(lineNo);
    }

    function toggleBreakpoint(line) {
        if (!editor || !monacoInstance) return;
        const model = editor.getModel();
        const currentDecorations = model.getLineDecorations(line);
        const hasBreakpoint = currentDecorations.some(d => d.options.glyphMarginClassName === "monaco-breakpoint");

        if (hasBreakpoint) {
            // Remove
            const toRemove = currentDecorations.filter(d => d.options.glyphMarginClassName === "monaco-breakpoint").map(d => d.id);
            editor.deltaDecorations(toRemove, []);
            console.log("Breakpoint removed at", line);
        } else {
            // Add
            editor.deltaDecorations([], [{
                range: new monacoInstance.Range(line, 1, line, 1),
                options: {
                    isWholeLine: true,
                    glyphMarginClassName: 'monaco-breakpoint',
                    stickiness: monacoInstance.editor.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges
                }
            }]);
            console.log("Breakpoint added at", line);
        }
    }

    async function makeZip(files) {
        const encoder = new TextEncoder();
        let fileRecords = [];
        let centralRecords = [];
        let offset = 0;

        function crc32(str) {
            let c = 0xffffffff;
            for (let i = 0; i < str.length; i++) {
                c ^= str.charCodeAt(i);
                for (let j = 0; j < 8; j++) {
                    const mask = -(c & 1);
                    c = (c >>> 1) ^ (0xEDB88320 & mask);
                }
            }
            return (c ^ 0xffffffff) >>> 0;
        }

        for (const f of files) {
            const data = encoder.encode(f.content);
            const filename = encoder.encode(f.name);
            const crc = crc32(f.content);

            const localHeader = new Uint8Array(30 + filename.length);
            const view = new DataView(localHeader.buffer);
            view.setUint32(0, 0x04034b50, true);
            view.setUint16(4, 20, true);
            view.setUint16(6, 0, true);
            view.setUint16(8, 0, true);
            view.setUint16(10, 0, true);
            view.setUint16(12, 0, true);
            view.setUint32(14, crc, true);
            view.setUint32(18, data.length, true);
            view.setUint32(22, data.length, true);
            view.setUint16(26, filename.length, true);
            view.setUint16(28, 0, true);
            localHeader.set(filename, 30);

            fileRecords.push(localHeader, data);

            const central = new Uint8Array(46 + filename.length);
            const cview = new DataView(central.buffer);
            cview.setUint32(0, 0x02014b50, true);
            cview.setUint16(4, 20, true);
            cview.setUint16(6, 20, true);
            cview.setUint16(8, 0, true);
            cview.setUint16(10, 0, true);
            cview.setUint16(12, 0, true);
            cview.setUint16(14, 0, true);
            cview.setUint32(16, crc, true);
            cview.setUint32(20, data.length, true);
            cview.setUint32(24, data.length, true);
            cview.setUint16(28, filename.length, true);
            cview.setUint16(30, 0, true);
            cview.setUint16(32, 0, true);
            cview.setUint16(34, 0, true);
            cview.setUint16(36, 0, true);
            cview.setUint32(38, offset, true);
            central.set(filename, 46);
            centralRecords.push(central);

            offset += localHeader.length + data.length;
        }

        const centralSize = centralRecords.reduce((s, b) => s + b.length, 0);
        const centralOffset = offset;
        const end = new Uint8Array(22);
        const eview = new DataView(end.buffer);
        eview.setUint32(0, 0x06054b50, true);
        eview.setUint16(4, 0, true);
        eview.setUint16(6, 0, true);
        eview.setUint16(8, files.length, true);
        eview.setUint16(10, files.length, true);
        eview.setUint32(12, centralSize, true);
        eview.setUint32(16, centralOffset, true);
        eview.setUint16(20, 0, true);

        const size = offset + centralSize + end.length;
        const out = new Uint8Array(size);
        let p = 0;
        for (const r of fileRecords) { out.set(r, p); p += r.length; }
        for (const r of centralRecords) { out.set(r, p); p += r.length; }
        out.set(end, p);
        return new Blob([out], { type: "application/zip" });
    }

    /* UTILS */
    // Removed populateLanguageSelect
    function languageToMonaco(l) {
        // Map our simple IDs to Monaco IDs
        const map = {
            c: "c", cpp: "cpp", java: "java", python: "python",
            javascript: "javascript", csharp: "csharp", go: "go",
            php: "php", ruby: "ruby", rust: "rust",
            typescript: "typescript", swift: "swift", kotlin: "kotlin"
        };
        return map[l] || "plaintext";
    }
    function guessLang(name) {
        if (name.endsWith(".py")) return "python";
        if (name.endsWith(".js")) return "javascript";
        if (name.endsWith(".c")) return "c";
        if (name.endsWith(".cpp")) return "cpp";
        if (name.endsWith(".java")) return "java";
        return "python";
    }
    function logOut(m) { stdout.textContent = m; }
    function logErr(m) { stderr.textContent = m; }

    function debouncedRun() {
        if (runTimeout) clearTimeout(runTimeout);
        runTimeout = setTimeout(run, 1500); // 1.5s delay
    }
}

/* ============================================================
   RESIZER MODULE
============================================================ */
function initResizer() {
    const resizer = document.getElementById("resizer");
    const aiPanel = document.getElementById("ai-panel");
    const container = document.getElementById("app-container");

    if (!resizer || !aiPanel) return;

    // Load saved size
    const savedSize = localStorage.getItem("aiPanelSize");
    const isMobile = window.innerWidth <= 900;

    if (savedSize) {
        if (isMobile) {
            aiPanel.style.height = savedSize;
        } else {
            aiPanel.style.width = savedSize;
        }
    }

    let isResizing = false;

    resizer.addEventListener("mousedown", (e) => {
        isResizing = true;
        resizer.classList.add("resizing");
        document.body.style.cursor = window.innerWidth > 900 ? "col-resize" : "row-resize";
        document.body.style.userSelect = "none"; // prevent selection during drag
    });

    document.addEventListener("mousemove", (e) => {
        if (!isResizing) return;

        const containerRect = container.getBoundingClientRect();
        const isDesktop = window.innerWidth > 900;

        if (isDesktop) {
            // Horizontal Resize (Right Side Panel)
            // Width = Container Width - Mouse X
            // Because panel is on the right, as mouse moves left (smaller X), width increases.
            // As mouse moves right (larger X), width decreases.

            // However, e.clientX is global.
            // Let's calculate new width based on distance from right edge.
            const rightEdge = containerRect.right;
            let newWidth = rightEdge - e.clientX;

            // Constraints
            if (newWidth < 200) newWidth = 200;
            if (newWidth > containerRect.width * 0.6) newWidth = containerRect.width * 0.6;

            aiPanel.style.width = `${newWidth}px`;
            localStorage.setItem("aiPanelSize", `${newWidth}px`);
        } else {
            // Vertical Resize
            let newHeight = e.clientY - containerRect.top;
            // Constraints
            if (newHeight < 150) newHeight = 150;
            if (newHeight > containerRect.height * 0.8) newHeight = containerRect.height * 0.8;

            aiPanel.style.height = `${newHeight}px`;
            localStorage.setItem("aiPanelSize", `${newHeight}px`);
        }
    });

    document.addEventListener("mouseup", () => {
        if (isResizing) {
            isResizing = false;
            resizer.classList.remove("resizing");
            document.body.style.cursor = "";
            document.body.style.userSelect = "";

            // Trigger resize for monaco to update layout
            window.dispatchEvent(new Event('resize'));
        }
    });
}

// COMMAND PALETTE LOGIC
function initCommandPalette() {
    const paletteBtn = document.getElementById("paletteBtn");
    const paletteModal = document.getElementById("paletteModal");
    const paletteInput = document.getElementById("paletteInput");
    const paletteResults = document.getElementById("paletteResults");

    const commands = [
        { name: "Run Project", icon: "▶", cmd: () => document.getElementById("runBtn").click(), shortcut: "F5" },
        { name: "New File", icon: "📄", cmd: () => document.getElementById("newFileBtn").click(), shortcut: "Ctrl+N" },
        { name: "Save Project", icon: "💾", cmd: () => document.getElementById("saveBtn").click(), shortcut: "Ctrl+S" },
        { name: "Toggle Theme", icon: "🌗", cmd: () => document.getElementById("themeBtn").click(), shortcut: "Ctrl+T" },
        { name: "Terminal Theme", icon: "💻", cmd: () => document.getElementById("terminalThemeBtn").click(), shortcut: "Ctrl+Shift+T" },
        { name: "Clear Chat", icon: "🧹", cmd: () => document.getElementById("clearChatBtn").click(), shortcut: "" },
        { name: "Search Files", icon: "🔍", cmd: () => document.getElementById("fileSearch").focus(), shortcut: "Ctrl+F" }
    ];

    function openPalette() {
        paletteModal.classList.remove("hidden");
        paletteInput.value = "";
        renderResults("");
        setTimeout(() => paletteInput.focus(), 50);
    }

    function closePalette() {
        paletteModal.classList.add("hidden");
    }

    function renderResults(query) {
        paletteResults.innerHTML = "";
        const filtered = commands.filter(c => c.name.toLowerCase().includes(query.toLowerCase()));

        filtered.forEach((c, idx) => {
            const div = document.createElement("div");
            div.className = "palette-item";
            if (idx === 0) div.classList.add("selected");
            div.innerHTML = `
                <div class="cmd-info">
                    <span class="cmd-icon">${c.icon}</span>
                    <span class="cmd-name">${c.name}</span>
                </div>
                <span class="cmd-shortcut">${c.shortcut}</span>
            `;
            div.onclick = () => {
                c.cmd();
                closePalette();
            };
            paletteResults.appendChild(div);
        });
    }

    if (paletteBtn) paletteBtn.onclick = openPalette;

    paletteModal.onclick = (e) => {
        if (e.target === paletteModal) closePalette();
    };

    paletteInput.oninput = (e) => renderResults(e.target.value);

    paletteInput.onkeydown = (e) => {
        if (e.key === "Escape") closePalette();
        if (e.key === "Enter") {
            const first = paletteResults.querySelector(".palette-item.selected");
            if (first) first.click();
        }
    };

    // Hotkeys
    document.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && (e.key === "p" || e.key === "P")) {
            e.preventDefault();
            openPalette();
        }
    });
}
