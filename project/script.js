// ============================================
// CONFIG — apna Render URL yahan daal dena
// ============================================
const API = 'http://localhost:5000';
// local testing ke liye: const API = 'http://localhost:5000';

// ============================================
// AUTH FUNCTIONS
// ============================================
async function loginUser() {
  const email    = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  try {
    const res  = await fetch(`${API}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (!res.ok) {
      document.getElementById('loginError').textContent = data.msg;
      return;
    }

    // Token save karo
    localStorage.setItem('token', data.token);
    localStorage.setItem('userName', data.user.name);

    // Login page hide karo
    document.getElementById('loginPage').style.display = 'none';

    // User ka naam update karo dashboard mein
    updateUserName(data.user.name);

  } catch (err) {
    document.getElementById('loginError').textContent = 'Server se connect nahi ho pa raha';
  }
}

async function registerUser() {
  const email    = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const name     = prompt('Apna poora naam daalo:');
  if (!name) return;

  try {
    const res  = await fetch(`${API}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name })
    });
    const data = await res.json();

    if (!res.ok) {
      document.getElementById('loginError').textContent = data.msg;
      return;
    }

    localStorage.setItem('token', data.token);
    localStorage.setItem('userName', data.user.name);
    document.getElementById('loginPage').style.display = 'none';
    updateUserName(data.user.name);

  } catch (err) {
    document.getElementById('loginError').textContent = 'Registration failed';
  }
}

function updateUserName(name) {
  // Sidebar aur topnav mein naam update karo
  const initials = name.split(' ').map(w => w[0]).join('').toUpperCase();
  document.querySelectorAll('.avatar').forEach(el => el.textContent = initials);
  document.querySelector('.user-card-name').textContent = name;
  document.querySelector('.page-title').textContent = `Good Morning, ${name.split(' ')[0]} 🌤`;
}

// Page load pe check karo — token hai ya nahi
window.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('token');
  if (token) {
    document.getElementById('loginPage').style.display = 'none';
    const name = localStorage.getItem('userName') || 'User';
    updateUserName(name);
    loadTodayData();      // aaj ka data load karo
    loadTrendData();      // chart data load karo
  }
});
function showPage(id, sidebarEl, mobileEl) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');

  if (sidebarEl) {
    document.querySelectorAll('.sidebar .nav-item').forEach(i => i.classList.remove('active'));
    sidebarEl.classList.add('active');
  }

  if (mobileEl) {
    document.querySelectorAll('.bottom-nav .bn-item').forEach(i => i.classList.remove('active'));
    mobileEl.classList.add('active');
  }

  setTimeout(() => {
    if (id === 'dashboard' && !window._trendDone) initTrendChart();
    if (id === 'report' && !window._reportDone) initReportChart();
    if (id === 'monthly' && !window._monthDone) initMonthChart();
  }, 100);
}

function selectMood(el) {
  document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
  el.classList.add('selected');
}

function toggleCheck(el) {
  el.classList.toggle('done');
  el.textContent = el.classList.contains('done') ? '✓' : '';
}

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: { backgroundColor: '#1a2240', padding: 10, cornerRadius: 8 }
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: '#9aa5be', font: { family: 'DM Sans', size: 11 } }
    },
    y: {
      grid: { color: 'rgba(100,130,200,0.08)' },
      ticks: { color: '#9aa5be', font: { family: 'DM Sans', size: 11 } },
      min: 0,
      max: 100
    }
  }
};

function initTrendChart() {
  window._trendDone = true;
  const ctx = document.getElementById('trendChart').getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 200);
  grad.addColorStop(0, 'rgba(139,124,246,0.25)');
  grad.addColorStop(1, 'rgba(139,124,246,0.0)');

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [
        {
          data: [55, 62, 58, 71, 68, 45, 68],
          borderColor: '#8b7cf6',
          backgroundColor: grad,
          borderWidth: 2.5,
          pointRadius: 5,
          pointBackgroundColor: '#8b7cf6',
          tension: 0.45,
          fill: true
        },
        {
          data: [75, 75, 75, 75, 75, 75, 75],
          borderColor: 'rgba(247,111,142,0.4)',
          borderWidth: 1.5,
          borderDash: [6, 4],
          pointRadius: 0,
          fill: false
        }
      ]
    },
    options: {
      ...chartDefaults,
      plugins: {
        ...chartDefaults.plugins,
        tooltip: {
          ...chartDefaults.plugins.tooltip,
          callbacks: {
            label: ctx => ` Score: ${ctx.raw}`
          }
        }
      }
    }
  });
}

function initReportChart() {
  window._reportDone = true;
  const ctx = document.getElementById('reportChart').getContext('2d');

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Sleep', 'Study', 'Exercise', 'Social', 'Screen Time', 'Water'],
      datasets: [{
        data: [55, 72, 30, 40, 65, 80],
        backgroundColor: ['#4f8ef7', '#8b7cf6', '#34c9a0', '#f7b84f', '#f76f8e', '#34c9a0'],
        borderRadius: 8,
        barThickness: 28
      }]
    },
    options: { ...chartDefaults }
  });
}

function initMonthChart() {
  window._monthDone = true;
  const ctx = document.getElementById('monthChart').getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 220);
  grad.addColorStop(0, 'rgba(79,142,247,0.2)');
  grad.addColorStop(1, 'rgba(79,142,247,0.0)');

  const days = Array.from({ length: 19 }, (_, i) => `Mar ${i + 1}`);
  const scores = [48, 52, 45, 61, 70, 78, 65, 55, 60, 74, 80, 72, 58, 62, 68, 55, 70, 65, 68];

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: days,
      datasets: [
        {
          data: scores,
          borderColor: '#4f8ef7',
          backgroundColor: grad,
          borderWidth: 2.5,
          pointRadius: 3,
          pointBackgroundColor: '#4f8ef7',
          tension: 0.4,
          fill: true
        },
        {
          data: Array(19).fill(75),
          borderColor: 'rgba(247,111,142,0.45)',
          borderDash: [6, 4],
          borderWidth: 1.5,
          pointRadius: 0,
          fill: false
        }
      ]
    },
    options: { ...chartDefaults }
  });
}

const botReplies = {
  stress: "Feeling stressed is completely valid, especially during exam season. 💙 Try breaking your tasks into smaller chunks. What's the one thing stressing you most right now?",
  focus: "Trouble focusing is common when you're mentally exhausted. Try the 2-minute rule: if a task takes less than 2 minutes, do it now. Then use 25-minute focused sessions with 5-minute breaks. Would you like a focus playlist recommendation?",
  breath: "Here's a quick breathing exercise 🌬:\n\n1. Breathe IN for 4 counts\n2. HOLD for 7 counts\n3. Breathe OUT for 8 counts\n\nRepeat 3–4 times. This activates your parasympathetic nervous system and reduces anxiety within minutes.",
  sleep: "Great question! For better sleep 😴:\n• Set a consistent bedtime (aim for 10:30 PM)\n• Avoid screens 45 mins before bed\n• Keep your room cool (18–20°C is ideal)\n• Try reading 10 pages of a light book before sleeping",
  anxious: "I hear you — anxiety can feel overwhelming. 💜 Remember: you are not your anxiety. Take 3 slow breaths right now. Then, write down the one thing you're most anxious about and one small step you can take today. You're stronger than you think.",
  default: "I understand. You're doing your best, and that truly matters. 🌿 Tell me more about how you're feeling — I'm here to listen and help you find a path forward."
};

function getBotReply(msg) {
  const m = msg.toLowerCase();
  if (m.includes('stress') || m.includes('overwhelm') || m.includes('pressure')) return botReplies.stress;
  if (m.includes('focus') || m.includes('concentrate') || m.includes('distract')) return botReplies.focus;
  if (m.includes('breath') || m.includes('breathing') || m.includes('calm')) return botReplies.breath;
  if (m.includes('sleep') || m.includes('tired') || m.includes('fatigue') || m.includes('rest')) return botReplies.sleep;
  if (m.includes('anxious') || m.includes('anxiety') || m.includes('worry') || m.includes('fear')) return botReplies.anxious;
  return botReplies.default;
}

function sendMsg() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;

  input.value = '';
  appendMsg('user', text);

  const typing = document.createElement('div');
  typing.className = 'msg bot';
  typing.innerHTML = `<div class="msg-bubble"><div class="typing"><span></span><span></span><span></span></div></div>`;
  document.getElementById('chatMessages').appendChild(typing);
  scrollChat();

  setTimeout(() => {
    typing.remove();
    appendMsg('bot', getBotReply(text));
  }, 1200 + Math.random() * 600);
}

function sendQuick(text) {
  document.getElementById('chatInput').value = text;
  sendMsg();
}

function appendMsg(type, text) {
  const msgs = document.getElementById('chatMessages');
  const now = new Date();
  const time = now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0');

  const div = document.createElement('div');
  div.className = `msg ${type}`;
  div.innerHTML = `<div class="msg-bubble">${text.replace(/\n/g, '<br>')}</div><div class="msg-time">${time}</div>`;
  msgs.appendChild(div);
  scrollChat();
}

function scrollChat() {
  const m = document.getElementById('chatMessages');
  m.scrollTop = m.scrollHeight;
}

function toggleView(el, view) {
  document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
}

// NAYA CODE — ye daal do
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("wellnessForm");

  if (form) {
    form.addEventListener("submit", async function(e) {
      e.preventDefault();

      const token = localStorage.getItem('token');
      if (!token) {
        alert('Pehle login karo!');
        return;
      }

      // Button disable karo taaki double submit na ho
      const btn = form.querySelector('button[type="submit"]');
      btn.textContent = 'Saving...';
      btn.disabled = true;

      const data = {
        sleepHours:       +document.getElementById("sleepHours").value,
        studyHours:       +document.getElementById("studyHours").value,
        mood:              document.getElementById("mood").value,
        waterIntake:      +document.getElementById("waterIntake").value,
        exerciseMinutes:  +document.getElementById("exerciseMinutes").value,
        screenTime:       +document.getElementById("screenTime").value,
        stressLevel:      +document.getElementById("stressLevel").value,
        academicPressure: +document.getElementById("academicPressure").value,
      };

      try {
        const res = await fetch(`${API}/api/wellness/checkin`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(data)
        });

        const result = await res.json();

        if (!res.ok) throw new Error(result.msg);

        // Success!
        alert(`✅ Saved! Aaj ka Burnout Score: ${result.burnoutScore}/100`);
        form.reset();

        // Dashboard charts refresh karo
        window._trendDone = false;
        loadTrendData();

      } catch (err) {
        alert('Error: ' + err.message);
      } finally {
        btn.textContent = 'Submit';
        btn.disabled = false;
      }
    });
  }
});
setTimeout(initTrendChart, 300);
// Trend chart ke liye live data
async function loadTrendData() {
  const token = localStorage.getItem('token');
  if (!token) return;

  try {
    const res  = await fetch(`${API}/api/wellness/trend`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();

    if (data.length > 0) {
      // Chart ko live data se update karo
      const labels = data.map(e =>
        new Date(e.date).toLocaleDateString('en-IN', { weekday: 'short' })
      );
      const scores = data.map(e => e.burnoutScore);

      // Chart already bana hua hai to update karo
      window._trendLabels = labels;
      window._trendScores = scores;
    }
  } catch (err) {
    console.log('Trend data load nahi hua:', err);
  }
}

// Aaj ka data dashboard mein dikhao
async function loadTodayData() {
  const token = localStorage.getItem('token');
  if (!token) return;

  try {
    const res  = await fetch(`${API}/api/wellness/today`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const entry = await res.json();

    if (entry) {
      // Score ring update karo
      document.querySelector('.ring-score').textContent = entry.burnoutScore;

      // Meta items update karo
      const metas = document.querySelectorAll('.meta-val');
      if (metas[0]) metas[0].textContent = entry.sleepHours + ' hrs';
      if (metas[1]) metas[1].textContent = entry.studyHours + ' hrs';
      if (metas[2]) metas[2].textContent = entry.mood || 'N/A';

      // Status text
      const status = entry.burnoutScore >= 75 ? 'High Stress' :
                     entry.burnoutScore >= 50 ? 'Medium Stress' : 'Low Stress';
      document.querySelector('.score-status').textContent = status;
    }
  } catch (err) {
    console.log('Today data nahi aaya:', err);
  }
}
async function sendMsg() {
  const input = document.getElementById('chatInput');
  const text  = input.value.trim();
  if (!text) return;

  input.value = '';
  appendMsg('user', text);

  // Typing indicator
  const typing = document.createElement('div');
  typing.className = 'msg bot';
  typing.innerHTML = `<div class="msg-bubble"><div class="typing"><span></span><span></span><span></span></div></div>`;
  document.getElementById('chatMessages').appendChild(typing);
  scrollChat();

  const token = localStorage.getItem('token');

  try {
    // Backend se real AI reply lo
    const res = await fetch(`${API}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ message: text })
    });

    const data = await res.json();
    typing.remove();
    appendMsg('bot', data.reply);

  } catch (err) {
    // Agar backend nahi chala to purana fallback use karo
    typing.remove();
    appendMsg('bot', getBotReply(text));
  }
}