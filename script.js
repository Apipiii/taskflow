// DATA AWAL DISAMAKAN DENGAN python/tasks.csv DI ZIP ASLI
const DEFAULT_TASKS = [
    {
        id: 1,
        title: "Mengerjakan Tugas Python",
        category: "Kuliah",
        priority: "Tinggi",
        status: "Proses",
        due_date: "2026-12-10",
        notes: "Tugas praktikum"
    },
    {
        id: 2,
        title: "Membuat Laporan",
        category: "Akademik",
        priority: "Sedang",
        status: "Selesai",
        due_date: "2026-12-08",
        notes: "Laporan praktikum"
    },
    {
        id: 3,
        title: "Belajar Laravel",
        category: "Programming",
        priority: "Rendah",
        status: "Belum Dikerjakan",
        due_date: "2026-12-15",
        notes: "Latihan mandiri"
    }
];

let tasks = JSON.parse(localStorage.getItem("taskflow_tasks_v2")) || [...DEFAULT_TASKS];
let currentUser = JSON.parse(localStorage.getItem("taskflow_session")) || null;
let currentView = "list";
let statusChart = null;
let categoryChart = null;

document.addEventListener("DOMContentLoaded", function () {
    // Menampilkan tanggal (sesuai script.js asli)
    const today = new Date();
    const todayEl = document.getElementById("today");
    if (todayEl) {
        todayEl.textContent = today.toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    // Tema gelap/terang tersimpan
    if (localStorage.getItem("taskflow_dark") === "true") {
        document.body.classList.add("dark-mode");
    }

    // Pencarian real-time
    const searchInput = document.getElementById("search");
    if (searchInput) {
        searchInput.addEventListener("input", renderTasks);
    }

    updateAuthUI();
    refreshDashboard();
});

function saveTasks() {
    localStorage.setItem("taskflow_tasks_v2", JSON.stringify(tasks));
    refreshDashboard();
}

function refreshDashboard() {
    updateStatistics();
    renderCharts();
    renderTasks();
}

// ==================== AUTENTIKASI ADMIN & USER ====================
function openLoginModal() {
    document.getElementById("login-modal").classList.remove("hidden");
}

function closeLoginModal() {
    document.getElementById("login-modal").classList.add("hidden");
}

function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById("login-username").value.trim().toLowerCase();
    const password = document.getElementById("login-password").value;
    quickLogin(username, password);
}

function quickLogin(username, password) {
    if (username === "admin" && password === "admin123") {
        currentUser = { name: "Administrator", role: "admin" };
    } else if (username === "user" && password === "user123") {
        currentUser = { name: "Mahasiswa", role: "user" };
    } else {
        alert("Username atau password salah! Gunakan akun demo: admin / admin123 atau user / user123.");
        return;
    }

    localStorage.setItem("taskflow_session", JSON.stringify(currentUser));
    closeLoginModal();
    updateAuthUI();
    refreshDashboard();
}

function logoutUser() {
    currentUser = null;
    localStorage.removeItem("taskflow_session");
    updateAuthUI();
    refreshDashboard();
}

function updateAuthUI() {
    const isLoggedIn = currentUser !== null;
    const isAdmin = isLoggedIn && currentUser.role === "admin";

    const badge = document.getElementById("role-badge");
    const btnLogin = document.getElementById("btn-login-open");
    const btnLogout = document.getElementById("btn-logout");
    const publicNotice = document.getElementById("public-notice");

    if (isLoggedIn) {
        badge.textContent = isAdmin ? "Admin Mode" : "User Mode";
        badge.className = "role-badge " + (isAdmin ? "admin" : "user");
        btnLogin.classList.add("hidden");
        btnLogout.classList.remove("hidden");
        publicNotice.classList.add("hidden");
    } else {
        badge.textContent = "Mode Publik";
        badge.className = "role-badge public";
        btnLogin.classList.remove("hidden");
        btnLogout.classList.add("hidden");
        publicNotice.classList.remove("hidden");
    }

    document.querySelectorAll(".admin-only").forEach(el => {
        el.classList.toggle("hidden", !isAdmin);
    });
}

// ==================== STATISTIK & GRAFIK ====================
function updateStatistics() {
    const total = tasks.length;
    const done = tasks.filter(t => t.status === "Selesai").length;
    const process = tasks.filter(t => t.status === "Proses").length;
    const pending = tasks.filter(t => t.status === "Belum Dikerjakan").length;

    document.getElementById("stat-total").textContent = total;
    document.getElementById("stat-pending").textContent = pending;
    document.getElementById("stat-process").textContent = process;
    document.getElementById("stat-done").textContent = done;

    const percent = total === 0 ? 0 : Math.round((done / total) * 100);
    document.getElementById("completion-percent").textContent = percent + "%";
    document.getElementById("completion-fill").style.width = percent + "%";
}

function renderCharts() {
    if (typeof Chart === "undefined") return;

    const done = tasks.filter(t => t.status === "Selesai").length;
    const process = tasks.filter(t => t.status === "Proses").length;
    const pending = tasks.filter(t => t.status === "Belum Dikerjakan").length;

    const ctxStatus = document.getElementById("statusChart");
    if (ctxStatus) {
        if (statusChart) statusChart.destroy();
        statusChart = new Chart(ctxStatus, {
            type: "doughnut",
            data: {
                labels: ["Belum Dikerjakan", "Proses", "Selesai"],
                datasets: [{
                    data: [pending, process, done],
                    backgroundColor: ["#e9a04d", "#5595df", "#43b786"],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: "bottom" } }
            }
        });
    }

    const catMap = {};
    tasks.forEach(t => {
        const cat = t.category || "Umum";
        catMap[cat] = (catMap[cat] || 0) + 1;
    });

    const ctxCat = document.getElementById("categoryChart");
    if (ctxCat) {
        if (categoryChart) categoryChart.destroy();
        categoryChart = new Chart(ctxCat, {
            type: "bar",
            data: {
                labels: Object.keys(catMap),
                datasets: [{
                    label: "Jumlah Tugas",
                    data: Object.values(catMap),
                    backgroundColor: "#725cf0",
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
            }
        });
    }
}

// ==================== RENDER DAFTAR & KANBAN ====================
function escapeHTML(str) {
    return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function renderTasks() {
    const keyword = (document.getElementById("search")?.value || "").toLowerCase();
    const filterStatus = document.getElementById("filter-status")?.value || "all";
    const filterPriority = document.getElementById("filter-priority")?.value || "all";
    const isLoggedIn = currentUser !== null;
    const isAdmin = isLoggedIn && currentUser.role === "admin";

    const filtered = tasks.filter(task => {
        const haystack = `${task.title} ${task.category} ${task.notes || ""}`.toLowerCase();
        const matchSearch = haystack.includes(keyword);
        const matchStatus = filterStatus === "all" || task.status === filterStatus;
        const matchPrio = filterPriority === "all" || task.priority === filterPriority;
        return matchSearch && matchStatus && matchPrio;
    });

    // 1. Render List View
    const listContainer = document.getElementById("task-list-container");
    if (filtered.length === 0) {
        listContainer.innerHTML = `<p class="empty">Tidak ada tugas yang sesuai. Tambahkan tugas baru!</p>`;
    } else {
        listContainer.innerHTML = filtered.map(task => {
            const deadlineText = task.due_date ? escapeHTML(task.due_date) : "Belum ditentukan";
            const notesHtml = task.notes ? `<span class="task-notes">Catatan: ${escapeHTML(task.notes)}</span>` : "";

            const statusControl = isLoggedIn
                ? `<select onchange="changeTaskStatus(${task.id}, this.value)">
                        <option value="Belum Dikerjakan" ${task.status === "Belum Dikerjakan" ? "selected" : ""}>Belum Dikerjakan</option>
                        <option value="Proses" ${task.status === "Proses" ? "selected" : ""}>Proses</option>
                        <option value="Selesai" ${task.status === "Selesai" ? "selected" : ""}>Selesai</option>
                   </select>`
                : `<span class="status-pill">${escapeHTML(task.status)}</span>`;

            const actionBtns = isLoggedIn
                ? `<button type="button" class="edit-btn" onclick="openEditModal(${task.id})" title="Edit Tugas">✎</button>
                   ${isAdmin ? `<button type="button" class="delete" onclick="deleteTask(${task.id})" title="Hapus Tugas">×</button>` : ""}`
                : "";

            return `
                <div class="task">
                    <div class="task-info">
                        <h3>${escapeHTML(task.title)}</h3>
                        <p>
                            ${escapeHTML(task.category || "Umum")} · Prioritas
                            <span class="prio-tag prio-${escapeHTML(task.priority)}">${escapeHTML(task.priority)}</span>
                        </p>
                        <small>Deadline: ${deadlineText}</small>
                        ${notesHtml}
                    </div>
                    <div class="task-actions">
                        ${statusControl}
                        ${actionBtns}
                    </div>
                </div>
            `;
        }).join("");
    }

    // 2. Render Kanban View
    const colPending = document.getElementById("kanban-pending");
    const colProcess = document.getElementById("kanban-process");
    const colDone = document.getElementById("kanban-done");

    colPending.innerHTML = "";
    colProcess.innerHTML = "";
    colDone.innerHTML = "";

    let cPend = 0, cProc = 0, cDone = 0;

    filtered.forEach(task => {
        const card = document.createElement("div");
        card.className = "kanban-card";
        if (isLoggedIn) {
            card.draggable = true;
            card.ondragstart = (e) => e.dataTransfer.setData("text/plain", task.id);
        }

        card.innerHTML = `
            <span class="prio-tag prio-${escapeHTML(task.priority)}">${escapeHTML(task.priority)}</span>
            <h4>${escapeHTML(task.title)}</h4>
            <p>${escapeHTML(task.category || "Umum")} · ${task.due_date || "-"}</p>
        `;

        if (task.status === "Selesai") {
            colDone.appendChild(card);
            cDone++;
        } else if (task.status === "Proses") {
            colProcess.appendChild(card);
            cProc++;
        } else {
            colPending.appendChild(card);
            cPend++;
        }
    });

    document.getElementById("k-count-pending").textContent = cPend;
    document.getElementById("k-count-process").textContent = cProc;
    document.getElementById("k-count-done").textContent = cDone;
}

// ==================== CRUD TUGAS ====================
function handleAddTask(e) {
    e.preventDefault();
    if (!currentUser) {
        alert("Silakan login sebagai Admin atau User terlebih dahulu untuk menambah tugas.");
        openLoginModal();
        return;
    }

    const title = document.getElementById("input-title").value.trim();
    const category = document.getElementById("input-category").value.trim() || "Umum";
    const priority = document.getElementById("input-priority").value;
    const status = document.getElementById("input-status").value;
    const due_date = document.getElementById("input-due").value;
    const notes = document.getElementById("input-notes").value.trim();

    if (!title) return;

    const newTask = {
        id: Date.now(),
        title,
        category,
        priority,
        status,
        due_date,
        notes
    };

    tasks.unshift(newTask);
    e.target.reset();
    if (status === "Selesai") celebrate();
    saveTasks();
}

function changeTaskStatus(id, newStatus) {
    if (!currentUser) return;
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.status = newStatus;
        if (newStatus === "Selesai") celebrate();
        saveTasks();
    }
}

function openEditModal(id) {
    if (!currentUser) return;
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    document.getElementById("edit-id").value = task.id;
    document.getElementById("edit-title").value = task.title;
    document.getElementById("edit-category").value = task.category;
    document.getElementById("edit-priority").value = task.priority;
    document.getElementById("edit-status").value = task.status;
    document.getElementById("edit-due").value = task.due_date || "";
    document.getElementById("edit-notes").value = task.notes || "";

    document.getElementById("edit-modal").classList.remove("hidden");
}

function closeEditModal() {
    document.getElementById("edit-modal").classList.add("hidden");
}

function handleEditTask(e) {
    e.preventDefault();
    const id = parseInt(document.getElementById("edit-id").value, 10);
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    task.title = document.getElementById("edit-title").value.trim();
    task.category = document.getElementById("edit-category").value.trim() || "Umum";
    task.priority = document.getElementById("edit-priority").value;
    task.status = document.getElementById("edit-status").value;
    task.due_date = document.getElementById("edit-due").value;
    task.notes = document.getElementById("edit-notes").value.trim();

    closeEditModal();
    if (task.status === "Selesai") celebrate();
    saveTasks();
}

function deleteTask(id) {
    if (!currentUser || currentUser.role !== "admin") {
        alert("Hanya Admin yang dapat menghapus tugas.");
        return;
    }
    if (confirm("Hapus tugas ini?")) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
    }
}

// ==================== DRAG & DROP KANBAN ====================
function allowDrop(e) {
    e.preventDefault();
}

function dropTask(e, newStatus) {
    e.preventDefault();
    if (!currentUser) return;
    const id = parseInt(e.dataTransfer.getData("text/plain"), 10);
    changeTaskStatus(id, newStatus);
}

// ==================== NAVIGASI & TAMPILAN ====================
function switchTaskView(view) {
    currentView = view;
    document.getElementById("task-list-container").classList.toggle("hidden", view !== "list");
    document.getElementById("kanban-container").classList.toggle("hidden", view !== "kanban");
    document.getElementById("btn-view-list").classList.toggle("active", view === "list");
    document.getElementById("btn-view-kanban").classList.toggle("active", view === "kanban");
}

function navigateMenu(e, section) {
    document.querySelectorAll(".nav-link").forEach(link => link.classList.remove("active"));
    e.currentTarget.classList.add("active");
}

function toggleTheme() {
    const isDark = document.body.classList.toggle("dark-mode");
    localStorage.setItem("taskflow_dark", isDark);
}

function celebrate() {
    if (typeof confetti === "function") {
        confetti({ particleCount: 65, spread: 55, origin: { y: 0.7 } });
    }
}

// ==================== POMODORO TIMER ====================
let pomoTime = 25 * 60;
let pomoTimer = null;

function renderPomodoro() {
    const m = String(Math.floor(pomoTime / 60)).padStart(2, "0");
    const s = String(pomoTime % 60).padStart(2, "0");
    document.getElementById("pomo-display").textContent = `${m}:${s}`;
}

function startPomodoro() {
    if (pomoTimer) return;
    pomoTimer = setInterval(() => {
        if (pomoTime > 0) {
            pomoTime--;
            renderPomodoro();
        } else {
            pausePomodoro();
            alert("Waktu fokus 25 menit selesai! Istirahat sebentar.");
        }
    }, 1000);
}

function pausePomodoro() {
    clearInterval(pomoTimer);
    pomoTimer = null;
}

function resetPomodoro() {
    pausePomodoro();
    pomoTime = 25 * 60;
    renderPomodoro();
}

// ==================== EKSPOR & IMPOR DATA ====================
function exportCSV() {
    // Format kolom sama persis dengan python/tasks.csv agar bisa dianalisis dengan analyze.py
    const header = ["id", "title", "category", "priority", "status", "due_date", "notes"];
    const rows = tasks.map(t => [
        t.id,
        `"${(t.title || "").replace(/"/g, '""')}"`,
        `"${(t.category || "").replace(/"/g, '""')}"`,
        t.priority,
        t.status,
        t.due_date || "",
        `"${(t.notes || "").replace(/"/g, '""')}"`
    ]);

    const csvContent = [header.join(","), ...rows.map(r => r.join(","))].join("\n");
    downloadBlob(csvContent, "tasks.csv", "text/csv;charset=utf-8;");
}

function exportJSON() {
    downloadBlob(JSON.stringify(tasks, null, 2), "taskflow_backup.json", "application/json");
}

function importJSON(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (ev) {
        try {
            const data = JSON.parse(ev.target.result);
            if (Array.isArray(data)) {
                tasks = data;
                saveTasks();
                alert("Data tugas berhasil dipulihkan!");
            }
        } catch {
            alert("Format file JSON tidak valid.");
        }
    };
    reader.readAsText(file);
}

function resetDefaultTasks() {
    if (confirm("Kembalikan daftar tugas ke data contoh awal (tasks.csv)?")) {
        tasks = [...DEFAULT_TASKS];
        saveTasks();
    }
}

function downloadBlob(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}
