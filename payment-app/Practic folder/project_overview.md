# Project Overview & Presentation Guide: Payment Application

This document is designed to give you a deep, comprehensive understanding of the project's architecture, features, and workflows so you can confidently present it and answer any questions.

---

## 1. Project Concept (The "Elevator Pitch")
**What is this project?**
This is a secure, full-stack digital wallet and payment platform. It allows users to manage balances across multiple currencies, send and receive money (both nationally and internationally), and view transaction histories. It includes an administrative dashboard for overseeing the platform, managing users, and verifying KYC (Know Your Customer) documents.

**Tech Stack Summary:**
- **Frontend:** React (Vite) + Framer Motion (Animations) + Stripe Elements
- **Backend:** Node.js + Express.js + Socket.IO (Real-time updates)
- **Database:** MongoDB (Mongoose)

---

## 2. Core Features & Capabilities

### A. Advanced Authentication & Security
- **JWT (JSON Web Tokens):** Used for maintaining secure, stateless user sessions.
- **Two-Factor Authentication (2FA):** Integrated using `speakeasy` and `qrcode`. Users can link their accounts to Google Authenticator for an extra layer of security.
- **Password Hashing:** Passwords are never stored in plain text; they are hashed using `bcryptjs`.
- **Account Freezing:** Admins have the ability to "freeze" suspicious accounts, blocking transactions.

### B. Multi-Currency Wallet System
The platform isn't just a single-balance app. The `User` model defines a primary `balance` (likely a default currency like INR) and a `wallets` object that holds balances for **USD, EUR, GBP, AED, and SGD**.

### C. Transaction Engine
Users can make different types of transactions:
- **National vs. International:** The `Transaction` model tracks the `transactionMode`. International transfers factor in exchange rates (`exchangeRate` field) and currency types.
- **Stripe Integration:** Used for adding funds to the wallet securely using credit/debit cards.
- **Escrow / Recipient Tracking:** Transactions track the `recipientIdentifier`, allowing peer-to-peer money transfers within the platform.

### D. Admin & Compliance (KYC)
- **KYC Verification:** Users have a `kycStatus` (`unverified`, `pending`, `verified`, `rejected`) and can upload documents (handled via `multer`).
- **Role-Based Access Control:** The backend has middleware (`adminMiddleware.js`) that restricts certain API routes (like viewing all users or approving KYC) to users with the `admin` role.

---

## 3. Database Architecture (The Data Models)

If someone asks "How is the data structured?", you should explain these two primary models:

### 1. The `User` Model (`/models/User.js`)
*   **Identity & Auth:** `name`, `email`, `password`, `phone`.
*   **Financials:** `balance` (default), `wallets` (object holding USD, EUR, GBP, AED, SGD).
*   **Security & Compliance:** `role` (user/admin), `kycStatus`, `kycDocument`, `isFrozen`, `isTwoFactorEnabled`, `twoFactorSecret`.
*   *Smart Features:* It has pre-save hooks to automatically hash passwords before they hit the database, and methods to generate password reset tokens.

### 2. The `Transaction` Model (`/models/Transaction.js`)
*   **Link to User:** `userId` (References the User who initiated it).
*   **Transaction Details:** `amount`, `type` (e.g., 'Money Sent', 'Money Received'), `status` (e.g., 'Success').
*   **International Logic:** `transactionMode` ('National' vs 'International'), `currency`, `exchangeRate`, `fee`.

---

## 4. Architectural Data Flow (How things work together)

**Scenario: A user wants to send money to another user.**
1.  **Frontend (React):** The user enters the recipient details and amount in the UI and clicks "Send".
2.  **API Call (Axios):** The frontend makes a POST request (e.g., `/api/transactions/send`) with the JWT token in the headers for authentication.
3.  **Backend (Express):**
    *   **Auth Middleware:** Verifies the JWT. If valid, attaches the user ID to the request.
    *   **Controller Logic:** Checks if the sender has sufficient `balance`. Checks if the sender's account is `isFrozen`.
    *   **Database Operations (Mongoose):**
        *   Deducts the amount from the Sender's balance.
        *   Adds the amount to the Receiver's balance.
        *   Creates two `Transaction` records (one for the sender showing a debit, one for the receiver showing a credit).
4.  **Real-time Update (Socket.IO):** The backend emits a websocket event to the receiver.
5.  **Frontend (React):** The receiver's UI updates instantly via `socket.io-client` (e.g., the Notification Bell rings).

---

## 5. Potential Q&A (Be prepared to answer these)

**Q: Why did you use MongoDB instead of a SQL database like PostgreSQL?**
*A: "MongoDB allows for a flexible schema. For example, our User model has a nested `wallets` object for multi-currency. NoSQL handles these nested, document-based structures very easily without needing complex join tables."*

**Q: How do you handle security when dealing with payments?**
*A: "We don't store credit card data directly. We use Stripe's SDKs to tokenize payment information. For internal security, we use JWT for stateless sessions, bcrypt for password hashing, and support Two-Factor Authentication (TOTP)."*

**Q: What happens if a user tries to send money but their internet drops midway?**
*A: "While we would ideally implement database transactions (ACID properties), our current model ensures checks are made sequentially. However, in a fully production-ready financial system, we would wrap the debit/credit Mongoose operations in a MongoDB Session Transaction so that if one fails, the whole operation rolls back."*

**Q: How do real-time notifications work?**
*A: "We establish a persistent WebSocket connection between the React client and the Node backend using Socket.IO. When an event happens (like receiving money), the server pushes that event directly to the client, removing the need for the client to constantly poll the server for updates."*
