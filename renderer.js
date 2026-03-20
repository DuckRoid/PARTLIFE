const content = document.getElementById('content');
const navItems = document.querySelectorAll('.nav-item');

let reminders = [
  { title: 'Pagar internet', date: '2026-03-25', note: 'Verificar referência MB' },
  { title: 'Consulta', date: '2026-03-28', note: 'Levar documentos' }
];

// Função global para ser chamada pelo onclick do HTML
window.showSection = function(page) {
  loadPage(page);
};

function setActive(page) {
  navItems.forEach((btn) => {
    // Tenta encontrar o identificador da página no dataset ou no texto do botão
    const btnPage = btn.dataset.page || btn.innerText.toLowerCase().trim();
    btn.classList.toggle('active', btnPage === page.toLowerCase());
  });
}

function loadPage(page) {
  if (!content) return;
  setActive(page);

  const p = page.toLowerCase();

  if (p === 'dashboard') {
    renderDashboard();
  } else if (p === 'lembretes') {
    renderRemindersPage();
  } else if (p === 'passwords') {
    renderSimplePage('Passwords', 'Área das passwords em construção.');
  } else if (p === 'emails') {
    renderSimplePage('Emails', 'Área dos emails em construção.');
  } else if (p === 'definicoes') {
    renderSimplePage('Definições', 'Área das definições em construção.');
  } else if (p === 'serverhost') {
    renderServerHostPage();
  }
}

// --- PÁGINA DO SERVIDOR (SERVERHOST) ---
function renderServerHostPage() {
  content.innerHTML = `
    <header class="header">
      <div>
        <span class="section-label">CONTROLO DE SERVIDOR</span>
        <h2>Minecraft Server Host</h2>
        <p class="subtitle">Gere o teu servidor caseiro diretamente pelo PARTLIFE.</p>
      </div>
    </header>

    <section class="hero-card">
      <div>
        <h3>Estado do Servidor</h3>
        <p>Clica abaixo para iniciar o terminal do servidor no teu Laptop.</p>
      </div>
    </section>

    <div class="reminder-form-card">
      <button class="main-btn" id="start-mc-btn" style="background: var(--green); width: 100%; height: 60px; font-size: 20px; cursor: pointer;">
        INICIAR SERVIDOR
      </button>
    </div>
  `;

  const btn = document.getElementById('start-mc-btn');
  if (btn) {
    btn.addEventListener('click', () => {
      console.log("A iniciar servidor...");
      // Verifica se a API do Electron existe (vinda do preload.js)
      if (window.electronAPI && window.electronAPI.startMinecraftServer) {
        window.electronAPI.startMinecraftServer();
      } else {
        console.error("API do Electron não detetada.");
      }
    });
  }
}

function renderDashboard() {
  content.innerHTML = `
    <header class="header">
      <div>
        <span class="section-label">Dashboard</span>
        <h2>Bem-vindo ao PARTLIFE</h2>
        <p class="subtitle">
          Um espaço simples para guardares lembretes, passwords, emails e outras secções.
        </p>
      </div>
      <button class="main-btn" id="dashboard-new-btn">Novo item</button>
    </header>

    <section class="hero-card">
      <div>
        <h3>O teu espaço pessoal</h3>
        <p>
          Mantém tudo organizado num só lugar, com acesso rápido e uma base pronta para crescer contigo.
        </p>
      </div>
    </section>

    <section class="cards">
      <article class="card">
        <div class="card-top green"></div>
        <h3>Lembretes</h3>
        <p>Cria eventos, datas e tarefas importantes.</p>
      </article>

      <article class="card">
        <div class="card-top red"></div>
        <h3>Passwords</h3>
        <p>Guarda acessos e informação privada com cuidado.</p>
      </article>

      <article class="card">
        <div class="card-top dark"></div>
        <h3>Emails</h3>
        <p>Organiza contas, logins e dados relacionados.</p>
      </article>
    </section>

    <section class="summary">
      <div class="summary-box">
        <span>Total Passwords</span>
        <strong>12</strong>
      </div>

      <div class="summary-box">
        <span>Total Lembretes</span>
        <strong>${reminders.length}</strong>
      </div>

      <div class="summary-box">
        <span>Total Emails</span>
        <strong>8</strong>
      </div>
    </section>
  `;

  document.getElementById('dashboard-new-btn')?.addEventListener('click', () => {
    loadPage('lembretes');
  });
}

function renderSimplePage(title, text) {
  content.innerHTML = `
    <header class="header">
      <div>
        <span class="section-label">${title.toUpperCase()}</span>
        <h2>${title}</h2>
        <p class="subtitle">${text}</p>
      </div>
    </header>
  `;
}

function renderRemindersPage() {
  content.innerHTML = `
    <header class="header">
      <div>
        <span class="section-label">LEMBRETES</span>
        <h2>Os teus lembretes</h2>
        <p class="subtitle">Adiciona e gere os teus lembretes pessoais.</p>
      </div>
      <button class="main-btn" id="add-reminder-btn">Novo lembrete</button>
    </header>

    <section class="hero-card">
      <div>
        <h3>Gestão simples</h3>
        <p>Guarda título, data e uma pequena nota para cada lembrete.</p>
      </div>
    </section>

    <section class="reminder-form-card">
      <h3>Adicionar lembrete</h3>
      <div class="form-grid">
        <div class="form-group">
          <label for="reminder-title">Título</label>
          <input id="reminder-title" type="text" placeholder="Ex: Pagar renda" />
        </div>
        <div class="form-group">
          <label for="reminder-date">Data</label>
          <input id="reminder-date" type="date" />
        </div>
      </div>
      <div class="form-group">
        <label for="reminder-note">Nota</label>
        <textarea id="reminder-note" rows="4" placeholder="Escreve uma nota..."></textarea>
      </div>
      <div class="form-actions">
        <button class="main-btn" id="save-reminder-btn">Guardar lembrete</button>
      </div>
    </section>

    <section class="cards" id="reminders-list"></section>
  `;

  document.getElementById('add-reminder-btn')?.addEventListener('click', () => {
    document.getElementById('reminder-title')?.focus();
  });

  document.getElementById('save-reminder-btn')?.addEventListener('click', addReminderFromForm);

  renderRemindersList();
}

function renderRemindersList() {
  const list = document.getElementById('reminders-list');
  if (!list) return;

  if (reminders.length === 0) {
    list.innerHTML = `
      <article class="card">
        <div class="card-top green"></div>
        <h3>Sem lembretes</h3>
        <p>Ainda não tens lembretes criados.</p>
      </article>
    `;
    return;
  }

  list.innerHTML = reminders
    .map((reminder, index) => `
        <article class="card reminder-card">
          <div class="card-top green"></div>
          <h3>${escapeHtml(reminder.title)}</h3>
          <p><strong>Data:</strong> ${escapeHtml(reminder.date || 'Sem data')}</p>
          <p>${escapeHtml(reminder.note || 'Sem nota')}</p>
          <div class="reminder-actions">
            <button class="danger-btn" data-delete-index="${index}">Eliminar</button>
          </div>
        </article>
      `)
    .join('');

  document.querySelectorAll('[data-delete-index]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const index = Number(btn.dataset.deleteIndex);
      reminders.splice(index, 1);
      renderRemindersPage();
    });
  });
}

function addReminderFromForm() {
  const titleInput = document.getElementById('reminder-title');
  const dateInput = document.getElementById('reminder-date');
  const noteInput = document.getElementById('reminder-note');

  const title = titleInput.value.trim();
  const date = dateInput.value;
  const note = noteInput.value.trim();

  if (!title) {
    alert('Tens de escrever um título para o lembrete.');
    titleInput.focus();
    return;
  }

  reminders.unshift({ title, date, note });
  renderRemindersPage();
}

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

// Listeners para os itens da navegação (caso não uses o onclick no HTML)
navItems.forEach((btn) => {
  btn.addEventListener('click', () => {
    const page = btn.dataset.page || btn.innerText.toLowerCase().trim();
    loadPage(page);
  });
});

// Inicialização
loadPage('dashboard');