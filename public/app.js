const socket = window.io();

const joinScreen = document.getElementById('join-screen');
const chatScreen = document.getElementById('chat-screen');
const usernameInput = document.getElementById('username-input');
const joinBtn = document.getElementById('join-btn');
const messageForm = document.getElementById('message-form');
const messageInput = document.getElementById('message-input');
const messagesEl = document.getElementById('messages');
const userListEl = document.getElementById('user-list');
const userCountEl = document.getElementById('user-count');
const currentUserEl = document.getElementById('current-user');

let myUsername = '';

function formatTime(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function appendMessage({ username, text, time }) {
  const isOwn = username === myUsername;
  const div = document.createElement('div');
  div.className = `msg ${isOwn ? 'own' : 'other'}`;
  div.innerHTML = `<div class="meta">${isOwn ? '' : `<strong>${username}</strong> · `}${formatTime(time)}</div><div>${escapeHtml(text)}</div>`;
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function appendSystem(text) {
  const div = document.createElement('div');
  div.className = 'system-msg';
  div.textContent = text;
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function updateUserList(users) {
  userListEl.innerHTML = '';
  userCountEl.textContent = users.length;
  users.forEach((u) => {
    const li = document.createElement('li');
    li.textContent = u;
    userListEl.appendChild(li);
  });
}

function joinChat() {
  const name = usernameInput.value.trim();
  if (!name) return;
  myUsername = name;
  currentUserEl.textContent = `👤 ${name}`;
  joinScreen.classList.add('hidden');
  chatScreen.classList.remove('hidden');
  messageInput.focus();
  socket.emit('join', name);
}

joinBtn.addEventListener('click', joinChat);
usernameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') joinChat();
});

messageForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = messageInput.value.trim();
  if (!text) return;
  socket.emit('message', text);
  messageInput.value = '';
});

socket.on('message', (data) => appendMessage(data));
socket.on('system', (text) => appendSystem(text));
socket.on('user_list', (users) => updateUserList(users));
