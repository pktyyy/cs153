const express = require('express');
const router = express.Router();
const plaidClient = require('../plaidClient');
const { loadTokens } = require('./plaid');

const DOORDASH_KEYWORDS = ['doordash', 'door dash', 'doordash*'];

function isDoorDash(transaction) {
  const name = (transaction.merchant_name || transaction.name || '').toLowerCase();
  return DOORDASH_KEYWORDS.some((kw) => name.includes(kw));
}

// GET /api/transactions?userId=...&startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
// Fetches live DoorDash transactions from Plaid using the stored access token.
router.get('/', async (req, res) => {
  try {
    const { userId = 'default-user', startDate, endDate } = req.query;
    const accessToken = loadTokens()[userId];

    if (!accessToken) {
      return res.status(401).json({ error: 'Bank account not connected. Please link via Plaid first.' });
    }

    const end = endDate || new Date().toISOString().split('T')[0];
    const start = startDate || getDateDaysAgo(180);

    const response = await plaidClient.transactionsGet({
      access_token: accessToken,
      start_date: start,
      end_date: end,
      options: { count: 500 },
    });

    const allTransactions = response.data.transactions;
    const doordashTransactions = allTransactions.filter(isDoorDash);

    const totalSpent = doordashTransactions.reduce((sum, t) => sum + t.amount, 0);
    const byMonth = groupByMonth(doordashTransactions);

    res.json({
      transactions: doordashTransactions,
      totalSpent: parseFloat(totalSpent.toFixed(2)),
      count: doordashTransactions.length,
      byMonth,
      source: 'plaid',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function getDateDaysAgo(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
}

function groupByMonth(transactions) {
  const map = {};
  for (const t of transactions) {
    const month = t.date.slice(0, 7);
    if (!map[month]) map[month] = { month, total: 0, count: 0 };
    map[month].total += t.amount;
    map[month].count += 1;
  }
  return Object.values(map)
    .map((m) => ({ ...m, total: parseFloat(m.total.toFixed(2)) }))
    .sort((a, b) => a.month.localeCompare(b.month));
}

module.exports = router;
