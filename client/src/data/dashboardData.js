
export const stockData = [
  { month: 'Jan', stockIn: 120, stockOut: 80 },
  { month: 'Feb', stockIn: 180, stockOut: 130 },
  { month: 'Mar', stockIn: 150, stockOut: 100 },
  { month: 'Apr', stockIn: 220, stockOut: 170 },
  { month: 'May', stockIn: 190, stockOut: 140 },
  { month: 'Jun', stockIn: 250, stockOut: 200 },
]

export const categoryData = [
  { name: 'Electronics', value: 400 },
  { name: 'Accessories', value: 300 },
  { name: 'Office Supplies', value: 250 },
  { name: 'Furniture', value: 180 },
  { name: 'Others', value: 118 },
]

export const transactions = [
  {
    id: 'TXN001',
    product: 'Wireless Mouse',
    type: 'Stock In',
    quantity: 50,
    date: '2026-11-19',
  },
  {
    id: 'TXN002',
    product: 'Mechanical Keyboard',
    type: 'Stock Out',
    quantity: 12,
    date: '2026-11-18',
  },
  {
    id: 'TXN003',
    product: 'USB Cable',
    type: 'Stock In',
    quantity: 100,
    date: '2026-11-18',
  },
  {
    id: 'TXN004',
    product: 'Laptop Stand',
    type: 'Stock Out',
    quantity: 8,
    date: '2026-11-17',
  },
]

export const lowStockProducts = [
  { id: 1, name: 'Wireless Mouse', quantity: 5, minimum: 10 },
  { id: 2, name: 'USB Cable', quantity: 3, minimum: 15 },
  { id: 3, name: 'Laptop Stand', quantity: 0, minimum: 10 },
  { id: 4, name: 'HDMI Cable', quantity: 4, minimum: 10 },
]
