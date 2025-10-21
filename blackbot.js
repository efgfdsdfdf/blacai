// DOM Elements
const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebarToggle');
const chatTopics = document.getElementById('chatTopics');
const newTopicBtn = document.getElementById('newTopicBtn');
const messages = document.getElementById('messages');
const composer = document.getElementById('composer');
const input = document.getElementById('input');
const sendBtn = document.getElementById('sendBtn');
const micBtn = document.getElementById('micBtn');
const usernameDisplay = document.getElementById('usernameDisplay');
const welcomeMsg = document.getElementById('welcomeMsg');
const logoutBtn = document.getElementById('logoutBtn');

// State
let currentTopic = null;
let topics = JSON.parse(localStorage.getItem('chatTopics')) || [];
let isListening = false;
let recognition = null;

// Initialize the app
function init() {
  // Load username if available
  const username = localStorage.getItem('username') || 'Student';
  usernameDisplay.textContent = `Hello, ${username}!`;
  welcomeMsg.textContent = `Welcome to Black AI Assistant, ${username}! 👋`;

  // Load topics
  renderTopics();
  
  // Set up event listeners
  setupEventListeners();
  
  // Initialize speech recognition if available
  initSpeechRecognition();
}

// Set up event listeners
function setupEventListeners() {
  // Sidebar toggle
  sidebarToggle.addEventListener('click', toggleSidebar);
  
  // New topic button
  newTopicBtn.addEventListener('click', createNewTopic);
  
  // Send message
  composer.addEventListener('submit', handleSendMessage);
  
  // Voice input
  micBtn.addEventListener('click', toggleVoiceInput);
  
  // Logout
  logoutBtn.addEventListener('click', handleLogout);
  
  // Close sidebar when clicking outside on mobile
  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768 && 
        !sidebar.contains(e.target) && 
        e.target !== sidebarToggle && 
        sidebar.classList.contains('show')) {
      toggleSidebar();
    }
  });
}

// Toggle sidebar visibility
function toggleSidebar() {
  if (window.innerWidth <= 768) {
    sidebar.classList.toggle('show');
    document.querySelector('main.app').classList.toggle('sidebar-open');
  } else {
    sidebar.classList.toggle('collapsed');
    document.querySelector('main.app').classList.toggle('sidebar-collapsed');
  }
}

// Create a new chat topic
function createNewTopic() {
  const topicName = prompt('Enter a name for the new topic:');
  if (topicName && topicName.trim() !== '') {
    const newTopic = {
      id: Date.now().toString(),
      name: topicName.trim(),
      messages: []
    };
    
    topics.push(newTopic);
    saveTopics();
    renderTopics();
    switchTopic(newTopic.id);
  }
}

// Delete a chat topic
function deleteTopic(id, e) {
  e.stopPropagation();
  if (confirm('Are you sure you want to delete this topic?')) {
    topics = topics.filter(topic => topic.id !== id);
    saveTopics();
    renderTopics();
    
    if (currentTopic && currentTopic.id === id) {
      currentTopic = null;
      messages.innerHTML = '';
    }
  }
}

// Switch to a different topic
function switchTopic(id) {
  currentTopic = topics.find(topic => topic.id === id);
  renderMessages();
  
  // Update active state in sidebar
  document.querySelectorAll('#chatTopics li').forEach(li => {
    li.classList.remove('active');
    if (li.dataset.id === id) {
      li.classList.add('active');
    }
  });
}

// Render the list of topics
function renderTopics() {
  chatTopics.innerHTML = '';
  
  if (topics.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'No topics yet';
    li.style.color = '#666';
    li.style.cursor = 'default';
    chatTopics.appendChild(li);
    return;
  }
  
  topics.forEach(topic => {
    const li = document.createElement('li');
    li.textContent = topic.name;
    li.dataset.id = topic.id;
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'del-btn';
    deleteBtn.innerHTML = '✕';
    deleteBtn.addEventListener('click', (e) => deleteTopic(topic.id, e));
    
    li.appendChild(deleteBtn);
    li.addEventListener('click', () => switchTopic(topic.id));
    
    chatTopics.appendChild(li);
  });
}

// Handle sending a message
function handleSendMessage(e) {
  e.preventDefault();
  
  const messageText = input.value.trim();
  if (messageText === '') return;
  
  // If no topic is selected, create one
  if (!currentTopic) {
    createNewTopic();
    if (!currentTopic) return; // User canceled topic creation
  }
  
  // Add user message
  addMessage('user', messageText);
  input.value = '';
  
  // Simulate AI response
  setTimeout(() => {
    const responses = [
      "I understand your question. Let me think about that...",
      "That's an interesting point. Based on my knowledge...",
      "I can help with that! Here's what I know...",
      "Great question! Let me provide some information..."
    ];
    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    addMessage('bot', randomResponse);
  }, 1000);
}

// Add a message to the current topic
function addMessage(sender, text) {
  if (!currentTopic) return;
  
  const message = {
    id: Date.now().toString(),
    sender,
    text,
    timestamp: new Date().toISOString()
  };
  
  currentTopic.messages.push(message);
  saveTopics();
  renderMessages();
}

// Render messages for the current topic
function renderMessages() {
  messages.innerHTML = '';
  
  if (!currentTopic || currentTopic.messages.length === 0) {
    const emptyMsg = document.createElement('li');
    emptyMsg.className = 'msg bot';
    emptyMsg.textContent = 'Start a conversation by typing a message below.';
    emptyMsg.style.fontStyle = 'italic';
    emptyMsg.style.color = '#666';
    messages.appendChild(emptyMsg);
    return;
  }
  
  currentTopic.messages.forEach(message => {
    const messageEl = document.createElement('li');
    messageEl.className = `msg ${message.sender}`;
    messageEl.textContent = message.text;
    messages.appendChild(messageEl);
  });
  
  // Scroll to bottom
  messages.scrollTop = messages.scrollHeight;
}

// Initialize speech recognition
function initSpeechRecognition() {
  if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      input.value = transcript;
      toggleVoiceInput(); // Stop listening
    };
    
    recognition.onerror = (event) => {
      console.error('Speech recognition error', event.error);
      toggleVoiceInput(); // Stop listening on error
    };
  } else {
    micBtn.disabled = true;
    micBtn.title = 'Speech recognition not supported';
  }
}

// Toggle voice input
function toggleVoiceInput() {
  if (!recognition) return;
  
  if (isListening) {
    recognition.stop();
    micBtn.style.background = '#00ffcc';
    isListening = false;
  } else {
    recognition.start();
    micBtn.style.background = '#ff4444';
    isListening = true;
  }
}

// Handle logout
function handleLogout(e) {
  e.preventDefault();
  if (confirm('Are you sure you want to logout?')) {
    localStorage.removeItem('username');
    window.location.href = 'index.html';
  }
}

// Save topics to localStorage
function saveTopics() {
  localStorage.setItem('chatTopics', JSON.stringify(topics));
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);