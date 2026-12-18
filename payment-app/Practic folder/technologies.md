# Technology Stack

Here is the complete list of technologies, frameworks, and libraries used across the website, broken down by frontend and backend.

### 🎨 Frontend (`payment-app`)

**Core Architecture & Build**
*   **React (v19)**: The core UI library used for building the user interface.
*   **Vite**: The build tool and development server, chosen for its fast hot-module replacement and optimized builds.

**Routing & Navigation**
*   **React Router (`react-router-dom`)**: Used for handling navigation and rendering different pages (e.g., Dashboard, Register, Transactions) without reloading the page.

**UI & Animations**
*   **Framer Motion**: Used for adding complex, smooth animations and transitions to your React components.
*   **Recharts**: A charting library used to build the data visualization graphs (likely on your admin/user dashboards).

**Communication & Real-time**
*   **Axios**: The HTTP client used to make API requests to your backend.
*   **Socket.IO Client (`socket.io-client`)**: Used for establishing a real-time, two-way websocket connection with the backend (likely for the notification bell or live transaction updates).

**Payments & Financials**
*   **Stripe (`@stripe/react-stripe-js` & `@stripe/stripe-js`)**: Used to securely embed Stripe's payment elements directly into the frontend for processing transactions.

**Utilities**
*   **jsPDF & jsPDF-AutoTable**: Used for generating downloadable PDF reports directly from the browser (e.g., transaction history reports).

---

### ⚙️ Backend (`backend`)

**Core Architecture**
*   **Node.js**: The runtime environment executing your server-side JavaScript.
*   **Express.js (v5)**: The web framework used to build your REST API routes (e.g., `/routes/fxRoutes.js`, `/routes/notificationRoutes.js`).

**Database & Modeling**
*   **MongoDB (via Mongoose)**: Your NoSQL database, with Mongoose acting as the Object Data Modeling (ODM) library to define schemas (like your `User` and `Transaction` models).

**Authentication & Security**
*   **JSON Web Tokens (`jsonwebtoken`)**: Used for user authentication and managing secure sessions.
*   **Bcrypt (`bcryptjs`)**: Used for securely hashing user passwords before storing them in the database.
*   **Speakeasy**: Used for generating Time-based One-Time Passwords (TOTP), which means you have Two-Factor Authentication (2FA) implemented.
*   **QR Code (`qrcode`)**: Likely used alongside Speakeasy to generate a QR code that users can scan with Google Authenticator for 2FA setup.
*   **Express Rate Limit (`express-rate-limit`)**: Middleware to protect your API from brute-force attacks and spam.
*   **Cookie Parser**: Middleware to parse cookies attached to client requests (often used with JWTs).
*   **CORS**: Middleware to allow your frontend application to securely communicate with your backend API.

**Real-time & Payments**
*   **Socket.IO (`socket.io`)**: The server-side websocket library that pushes real-time notifications/updates to the frontend.
*   **Stripe (`stripe`)**: The server-side SDK for interacting with the Stripe API (processing payments, creating intents, verifying webhooks).

**File Handling**
*   **Multer**: Middleware used for handling `multipart/form-data`, which is primarily used for uploading files (e.g., user profile pictures).
