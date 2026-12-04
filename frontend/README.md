# Cashly - Personal Expense Tracker

Cashly is a personal expense tracker that helps users manage their income, expenses, and financial activities in one place. It provides a clean and responsive dashboard where users can track transactions, organize categories, view financial reports, and manage their account settings.

## Screenshots

**Register**

![Cashly Register](public/screenshots/register.png)

**Login**

![Cashly Login](public/screenshots/login.png)

### Dashboard

![Cashly Dashboard](public/screenshots/dashboard.png)

### Transactions

![Cashly Transactions](public/screenshots/transactions.png)

### Categories

![Cashly Categories](public/screenshots/categories.png)

### Financial Reports

![Cashly Reports](public/screenshots/reports.png)

### Settings

![Cashly Settings](public/screenshots/settings.png)

### Profile

![Cashly Profile](public/screenshots/profile.png)

## Features

- **Authentication:** User registration, login, forgot password, and password reset.
- **Dashboard:** Overview of income, expenses, balance, and recent transactions.
- **Transaction Management:** Create, edit, delete, search, filter, and paginate transactions.
- **Category Management:** Create, update, and delete income and expense categories.
- **Financial Reports:** View financial summaries and income and expense breakdowns.
- **Profile Management:** View and update personal profile information.
- **Account Settings:** Manage preferences, currency, appearance, and password.
- **Theme Support:** Switch between light and dark modes.
- **Responsive Design:** Layout designed for different screen sizes.

## Technologies

- **React** – User interface library
- **TypeScript** – Programming language
- **Vite** – Frontend build tool
- **Tailwind CSS** – Styling
- **React Router DOM** – Client-side routing
- **Axios** – API communication
- **Recharts** – Financial data visualization
- **Lucide React** – Icons

## Project Structure

```text
frontend/
├── public/
├── screenshots/
│   ├── dashboard.png
│   ├── login.png
│   ├── register.png
│   ├── categories.png
│   ├── transactions.png
│   ├── reports.png
│   ├── settings.png
│   └── profile.png
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   └── layout/
│   ├── contexts/
│   ├── layouts/
│   ├── pages/
│   ├── services/
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   ├── App.css
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── vite.config.ts
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js (v22 or later recommended)
- npm
- A running instance of the Cashly backend

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd personal-expense-tracker/frontend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the frontend root directory:

```env
VITE_API_URL=http://localhost:3000/api
```

This variable specifies the backend API URL used by the frontend.

### 4. Start the Development Server

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

Make sure the backend is running before using features that require API communication.

## Available Scripts

| Command           | Description                         |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Start the development server        |
| `npm run build`   | Type-check and build for production |
| `npm run preview` | Preview the production build        |
| `npm run lint`    | Run ESLint                          |

## Production Build

To create an optimized production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

The generated production files will be available in the `dist/` directory.

## Application Configuration

The frontend uses:

- **React Context API** for authentication, user information, transactions, and theme state.
- **Axios** for communication with the backend API.
- **React Router DOM** for navigation and protected routes.
- **Recharts** for financial charts and data visualization.
- **Tailwind CSS** for responsive styling.

## Backend Integration

Cashly communicates with a NestJS backend API.

Default API URL:

```text
http://localhost:3000/api
```

Make sure the backend is running and the `VITE_API_URL` environment variable is configured correctly.

## Supported Currencies

- ETB – Ethiopian Birr
- USD – US Dollar
- EUR – Euro
- GBP – British Pound

## License

This project is developed for educational and portfolio purposes.
