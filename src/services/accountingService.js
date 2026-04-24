// Static demo accounting service. No localhost API or database required.
const demoAccounts = [
  { accountName: 'Sales', debit: 0, credit: 8500, balance: 8500 },
  { accountName: 'Inventory', debit: 5200, credit: 0, balance: 5200 },
  { accountName: 'UPI Receipts', debit: 0, credit: 3200, balance: 3200 },
];

const accountingService = {
  getAllAccounts: async () => demoAccounts,
  getProductLedger: async () => [],
  addTransaction: async () => ({ success: true }),
  getLedgerHistory: async () => [],
  getAllLedger: async () => [],
  getProfitLoss: async () => ({ sales: 8500, expenses: 5200, profit: 3300 }),
  getBalanceSheet: async () => ({ assets: 5200, liabilities: 0, equity: 5200 }),
};

export default accountingService;
