// Static demo finance service. No localhost API or MongoDB connection required.
const demoFinances = [
  { _id: 'fin_1', productName: 'Premium Ponni Rice 5kg', costPrice: 360, sellingPrice: 420, quantitySold: 10, status: 'profit' },
  { _id: 'fin_2', productName: 'Toor Dal 1kg', costPrice: 115, sellingPrice: 140, quantitySold: 15, status: 'profit' },
];

const financeService = {
  getProductFinances: async () => demoFinances,
  getProductFinance: async (id) => demoFinances.find((item) => item._id === id),
  createProductFinance: async (data) => ({ ...data, _id: `fin_${Date.now()}` }),
  updateProductFinance: async (id, data) => ({ ...data, _id: id }),
  updateQuantitySold: async (id, quantitySold) => ({ _id: id, quantitySold }),
  deleteProductFinance: async () => ({ success: true }),
  getFinancialSummary: async () => ({ totalRevenue: 8500, totalCost: 5200, totalProfit: 3300, profitMargin: 38.8 }),
  getTransactions: async () => [],
  addExpense: async (data) => ({ ...data, _id: `exp_${Date.now()}` }),
};

export default financeService;
