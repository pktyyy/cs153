const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const plaidClient = require('../plaidClient');
const { Products, CountryCode } = require('plaid');

const TOKENS_FILE = path.join(__dirname, '../../tokens.json');

function loadTokens() {
  try { return JSON.parse(fs.readFileSync(TOKENS_FILE, 'utf8')); }
  catch { return {}; }
}

function saveTokens(tokens) {
  fs.writeFileSync(TOKENS_FILE, JSON.stringify(tokens, null, 2));
}

router.get('/status', (req, res) => {
  const { userId = 'default-user' } = req.query;
  res.json({ connected: !!loadTokens()[userId] });
});

router.post('/create_link_token', async (req, res) => {
  try {
    const response = await plaidClient.linkTokenCreate({
      user: { client_user_id: req.body.userId || 'default-user' },
      client_name: 'DoorDash Spending Tracker',
      products: [Products.Transactions],
      country_codes: [CountryCode.Us],
      language: 'en',
    });
    res.json({ link_token: response.data.link_token });
  } catch (err) {
    const plaidError = err.response?.data;
    console.error('[Plaid] create_link_token failed:', JSON.stringify(plaidError || err.message, null, 2));
    res.status(500).json({
      error: plaidError?.error_message || err.message,
      error_code: plaidError?.error_code,
      error_type: plaidError?.error_type,
    });
  }
});

router.post('/exchange_public_token', async (req, res) => {
  try {
    const { public_token, userId = 'default-user' } = req.body;
    const response = await plaidClient.itemPublicTokenExchange({ public_token });
    const tokens = loadTokens();
    tokens[userId] = response.data.access_token;
    saveTokens(tokens);
    res.json({ success: true });
  } catch (err) {
    const plaidError = err.response?.data;
    console.error('[Plaid] exchange_public_token failed:', JSON.stringify(plaidError || err.message, null, 2));
    res.status(500).json({
      error: plaidError?.error_message || err.message,
      error_code: plaidError?.error_code,
    });
  }
});

module.exports = router;
module.exports.loadTokens = loadTokens;
