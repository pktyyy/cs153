require('dotenv').config();
const express = require('express');
const cors = require('cors');
const plaidRoutes = require('./routes/plaid');
const transactionRoutes = require('./routes/transactions');
const profileRoutes = require('./routes/profile');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/plaid', plaidRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/profile', profileRoutes);

app.get('/health', (req, res) => res.json({
  status: 'ok',
  plaidEnvironment: process.env.PLAID_ENV || 'sandbox',
}));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  const env = process.env.PLAID_ENV || 'sandbox';
  console.log(`Server running on port ${PORT}`);
  console.log(`Plaid environment: ${env.toUpperCase()}`);
  if (env === 'sandbox') {
    console.log('  → Using Plaid Sandbox. To go live: set PLAID_ENV=production and PLAID_SECRET=<production_secret> in .env');
  } else {
    console.log('  → Using Plaid Production. Live bank transactions active.');
  }
});
