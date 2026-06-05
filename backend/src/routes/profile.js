const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

const PROFILES_FILE = path.join(__dirname, '../../profiles.json');

function loadProfiles() {
  try { return JSON.parse(fs.readFileSync(PROFILES_FILE, 'utf8')); }
  catch { return {}; }
}

function saveProfiles(profiles) {
  fs.writeFileSync(PROFILES_FILE, JSON.stringify(profiles, null, 2));
}

router.get('/', (req, res) => {
  const { userId = 'default-user' } = req.query;
  const profiles = loadProfiles();
  res.json(profiles[userId] || { name: '', email: '', avatar: '🧑' });
});

router.put('/', (req, res) => {
  const { userId = 'default-user', name = '', email = '', avatar = '🧑' } = req.body;
  const profiles = loadProfiles();
  profiles[userId] = { name, email, avatar };
  saveProfiles(profiles);
  res.json({ success: true });
});

module.exports = router;
