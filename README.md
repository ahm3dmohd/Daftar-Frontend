# Daftar (دفتر) · Frontend

Daftar means *ledger* in Arabic. It’s a point-of-sale and inventory application for retail teams. Cashiers can complete sales and issue receipts, while inventory managers can track stock levels and see which products need restocking.

[Frontend repository](https://github.com/ahm3dmohd/Daftar-Frontend) · [Backend API repository](https://github.com/ahm3dmohd/Daftar-Backend) · [Local setup](#local-setup)

## Features

- **Checkout** — Open a cash session, add products to the cart, select a payment method, and complete a sale.
- **Order history** — Review order details and download PDF receipts for completed sales. Authorized managers can archive orders without changing stock or payments.
- **Product catalog** — Browse products by category and maintain product and category records.
- **Inventory** — Receive stock, review stock movements, and identify low-stock products on the inventory dashboard.
- **Administration** — Register a company, switch between companies as an administrator, manage employees, and update company settings.

## Screenshots

### Dashboard
![alt text](image-5.png)

### Point of sale
![alt text](image.png)
### Order history
![alt text](image-1.png)

### Product catalog
![alt text](image-2.png)

### Employee management
![alt text](image-3.png)

### Companies Management
![alt text](image-4.png)

## Roles and permissions

All active users can view products and categories. The frontend uses the signed-in user’s role and account settings to determine which additional pages and actions are available.

| Role | Additional access |
| --- | --- |
| Cashier | Use checkout, review orders, and download receipts |
| Cashier manager | All cashier actions, plus archive orders and view employees |
| Inventory employee | Receive stock |
| Inventory manager | Receive stock, manage the catalog, review inventory and stock movements, and view employees |
| Administrator | Manage companies, settings, employees, catalog, and inventory, plus perform cashier manager actions |

Checkout and order history require POS access to be enabled, including for administrators.

## Technology

| Tool | Purpose |
| --- | --- |
| React 19 | Pages, reusable components, and interface state |
| React Router 7 | Client-side navigation and protected routes |
| Axios | API requests and bearer-token authentication |
| CSS | Page layouts and component styling |
| Vite 8 | Local development and production builds |
| ESLint | Static code checks |

## Local setup

Use Node.js 22.12+ on the Node 22 release line or a newer supported LTS version, with npm installed.

### 1. Start the API

Follow the [backend setup guide](https://github.com/ahm3dmohd/Daftar-Backend#how-to-run-it) to configure MongoDB and start the API. The default local address is `http://localhost:3000`. Keep the API running in a separate terminal.

### 2. Install the frontend

```bash
git clone https://github.com/ahm3dmohd/Daftar-Frontend.git
cd Daftar-Frontend
npm ci
```

### 3. Configure the API address

Create a file named `.env.local` beside `package.json`.

```dotenv
VITE_BACK_END_SERVER_URL=http://localhost:3000
```

Use the server address without an `/api` suffix. Restart Vite after changing this value.

### 4. Run the application

```bash
npm run dev
```

Open the URL printed by Vite, usually [localhost:5173](http://localhost:5173). If you seeded the backend, sign in with a [demo account](https://github.com/ahm3dmohd/Daftar-Backend#try-it) to explore the different roles.

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Check the source code with ESLint |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally after building |

## Project structure

```text
src/
├── components/   Shared navigation, page layout, access checks, and forms
├── pages/        Screens for authentication, sales, inventory, and administration
├── services/     Axios client and API requests grouped by feature
├── utils/        Permission checks and point-of-sale helpers
├── App.jsx       Routes and account state
└── main.jsx      React entry point
```
