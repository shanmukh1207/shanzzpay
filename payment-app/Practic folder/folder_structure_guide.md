# Complete Folder Structure Guide

When explaining this project to an interviewer or a team member, it is critical to explain *how* the code is organized. Our project uses a **Decoupled Architecture** (often referred to as a Headless architecture or Client-Server architecture). This means the Frontend (`payment-app`) and Backend (`backend`) are completely separate entities that only communicate via APIs.

Here is the deep dive into how everything is organized and *why*.

---

## 🏗️ 1. The Backend Structure (Node.js/Express)

Our backend follows a modified **MVC (Model-View-Controller)** pattern. Because we don't have "Views" on the server (React handles that), we use a **Model-Route-Middleware** structure.

### `backend/models/` (The Data Layer)
*   **What it is:** Contains Mongoose schemas (e.g., `User.js`, `Transaction.js`).
*   **Purpose:** This defines the exact shape of your database. It dictates what fields exist, what data types they are (String, Number), and adds validation at the database level.
*   **Why separate it?** If you ever need to change how a User is saved, you only look here. It isolates database logic from business logic.

### `backend/routes/` (The Business Logic Layer)
*   **What it is:** Contains the API endpoints (e.g., `authRoutes.js`, `transactionRoutes.js`).
*   **Purpose:** These files define the URLs the frontend can call (like `POST /api/auth/login`). They also contain the "Controller" logic—the actual code that runs when that URL is hit (checking passwords, updating balances).
*   **Why separate it?** Imagine having 100 API endpoints. If they were all in one `server.js` file, it would be 5,000 lines long and unreadable. Grouping them by feature (Auth, Transactions, Admin) makes the codebase maintainable.

### `backend/middleware/` (The Security Layer)
*   **What it is:** Functions that run *before* the route logic (e.g., `authMiddleware.js`, `adminMiddleware.js`).
*   **Purpose:** Gatekeepers. They check if a user is logged in or if they are an admin. 
*   **Why separate it?** **DRY Principle (Don't Repeat Yourself)**. Instead of writing token-checking logic inside all 50 secure routes, you write it once in a middleware folder and attach it to the routes that need it.

### `backend/uploads/` & `backend/utils/`
*   **`uploads/`:** A storage directory for user-uploaded files (like KYC documents or avatars) before they are processed or moved to cloud storage.
*   **`utils/`:** Contains small, reusable helper functions (like `currencyHelper.js` for exchange rates) that can be imported anywhere.

---

## 🎨 2. The Frontend Structure (React/Vite)

Our React application uses a **Page/Component-based Architecture**.

### `payment-app/src/pages/` (The Views)
*   **What it is:** Contains full-screen views that correspond to a Route (e.g., `DashboardHome.jsx`, `Register.jsx`, `SendMoney.jsx`).
*   **Purpose:** These are the "containers". A page is responsible for fetching data from the backend and organizing smaller components on the screen.

### `payment-app/src/components/` (The Building Blocks)
*   **What it is:** Small, reusable UI elements (e.g., `AddMoneyModal.jsx`, `NotificationBell.jsx`, `BalanceChart.jsx`).
*   **Purpose:** These components take in data (props) and render UI. They do not dictate the overall layout of the screen.
*   **Why separate Pages vs. Components?** Reusability. You might want the `NotificationBell` on the Dashboard, the Profile page, and the Settings page. By making it a standalone component, you write the code once and drop it into multiple Pages.

### `payment-app/src/DataContext.jsx` (Global State)
*   **What it is:** React Context API configuration.
*   **Purpose:** Solves "Prop Drilling". If a user logs in, the Navbar needs their name, the Dashboard needs their balance, and the Settings page needs their email. Instead of passing this data down 10 levels of components, Context provides a "global cloud" of data that any component can tap into instantly.

---

## 🚀 3. Why is this Structure Better?

If an interviewer asks, "Why did you organize the project this way instead of a monolithic structure?", here is your answer:

### A. Separation of Concerns (SoC)
Every folder has exactly one job. The `models` folder doesn't care about HTTP requests. The `components` folder doesn't care about database routing. If a bug occurs with a user's balance, you know immediately to check `Transaction.js` or `transactionRoutes.js`. You don't have to hunt through unrelated UI code.

### B. Team Scalability
In a professional environment, teams are split into Frontend and Backend developers. Because the folders are completely decoupled:
*   A backend dev can work in the `routes/` folder optimizing API speed.
*   A frontend dev can work in the `components/` folder redesigning a button.
*   They will never accidentally overwrite each other's code (no merge conflicts).

### C. Technology Swapping (Future-Proofing)
Because the frontend and backend only communicate via standard JSON APIs, you are future-proof. 
*   Want to build a mobile app? You don't need to touch the backend. You just build an iOS app that calls the exact same `routes/`.
*   Want to switch from React to Vue.js? You can delete the `payment-app` folder entirely and rewrite it in Vue, and the backend won't even notice.

---

## 🗣️ Summary for Presentation
"We chose a **decoupled, feature-based architecture**. By separating our React frontend from our Express backend, and strictly categorizing files into Models, Routes, Pages, and Components, we ensure the codebase adheres to the **Single Responsibility Principle**. This makes the code highly readable, easy to debug, and infinitely scalable for future developer teams."
