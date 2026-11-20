
# StockFlow

A full-stack inventory management system built using the MERN stack.

StockFlow provides a centralized platform for managing products, suppliers, inventory movements, purchase orders, sales orders and business analytics.

## Features

- Interactive inventory dashboard
- Product management with CRUD operations
- Category and supplier management
- Stock In and Stock Out transactions
- Automatic stock quantity updates
- Low stock and out-of-stock alerts
- Purchase and sales order management
- Multi-product orders
- Order completion and cancellation
- Financial reports and analytics
- CSV report exports
- JWT authentication
- Role-based authorization
- Password management
- Responsive user interface

## Technologies Used

### Frontend

- React.js
- Vite
- Tailwind CSS
- React Router
- Axios
- Recharts
- Lucide React

### Backend

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JSON Web Tokens
- bcryptjs

## Project Structure

```text
StockFlow/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   └── server.js
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account
- Git

### Backend Setup

```bash
cd server
npm install
```

Create a `.env` file using `.env.example` as a template.

Configure your MongoDB connection string, JWT secret and administrator credentials.

Start the backend:

```bash
npm run dev
```

### Frontend Setup

Open a separate terminal:

```bash
cd client
npm install
```

Create a `.env` file containing:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open http://localhost:5173

## Demonstration Data

The project includes scripts for generating simulated inventory and business records:

- 200 products
- 8 product categories
- 20 suppliers
- 500 historical stock transactions
- 150 purchase and sales orders

Run the seed scripts in the following order on a demonstration database.

```bash
cd server

npm run seed
npm run seed:categories
npm run seed:suppliers
npm run seed:transactions
npm run seed:orders
npm run seed:admin
```

All demonstration records are simulated and are intended for development and portfolio purposes.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/login | User login |
| GET | /api/auth/me | Current user |
| PATCH | /api/auth/password | Change password |
| GET | /api/dashboard | Dashboard statistics |
| GET | /api/products | Retrieve products |
| POST | /api/products | Create product |
| PUT | /api/products/:id | Update product |
| DELETE | /api/products/:id | Delete product |
| GET | /api/categories | Retrieve categories |
| GET | /api/suppliers | Retrieve suppliers |
| GET | /api/stock/transactions | Stock history |
| POST | /api/stock/transactions | Record stock movement |
| GET | /api/orders | Retrieve orders |
| POST | /api/orders | Create order |
| PATCH | /api/orders/:id/complete | Complete order |
| PATCH | /api/orders/:id/cancel | Cancel order |

Inventory endpoints require authentication.

## Security

- Password hashing using bcrypt
- JWT-based authentication
- Protected frontend routes
- Role-based backend permissions
- Backend input validation
- MongoDB transactions for stock operations
- Prevention of negative stock quantities
- Restricted direct stock quantity updates

## Application Screenshots

### Login Page
![Login Page](screenshots/LoginPage.png)

### Dashboard
![Dashboard Overview](screenshots/Dashboard1.png)
![Dashboard Analytics](screenshots/Dashboard2.png)
![Dashboard Activity](screenshots/Dashboard3.png)

### Product Management

#### Products Overview
![Products Page](screenshots/ProductsPage.png)

#### Add Product
![Add Product](screenshots/AddProducts.png)

#### Update Product
![Update Product](screenshots/UpdateProducts.png)

#### Product Filtering
![Product Filtering](screenshots/ProductsFiltering.png)

### Category Management

#### Categories Overview
![Categories Page](screenshots/CategoriesPage.png)

#### Add Category
![Add Category](screenshots/AddCategories.png)

#### Update Category
![Update Category](screenshots/UpdateCategories.png)

### Supplier Management

#### Suppliers Overview
![Suppliers Page](screenshots/SupplierPage.png)

#### Add Supplier
![Add Supplier](screenshots/AddSupplier.png)

#### Update Supplier
![Update Supplier](screenshots/UpdateSupplier.png)

### Stock Management
![Stock Management](screenshots/StockManagementPage.png)

### Purchase and Sales Orders
![Orders Page](screenshots/OrdersPage.png)

### Reports and Analytics
![Financial Analytics](screenshots/Reports%26AnalyticsPage1.png)
![Inventory Reports](screenshots/Reports%26AnalyticsPage2.png)

### Account Settings
![Settings Page](screenshots/SettingsPage.png)


## Project Status

Portfolio demonstration application.

Further production security hardening and automated testing are planned.

## Author

Isma Haseemdeen

Developed as a full-stack software development portfolio project.
