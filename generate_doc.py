import os
import time
from playwright.sync_api import sync_playwright
import markdown

def generate_pdf():
    print("Taking screenshots and generating PDF via Playwright...")
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1280, "height": 800})
        
        try:
            # 1. Home
            page.goto("http://localhost:5173/")
            page.wait_for_timeout(2000)
            page.screenshot(path="screenshot_home.png")
            
            # 2. Login
            page.goto("http://localhost:5173/login")
            page.wait_for_timeout(1000)
            page.screenshot(path="screenshot_login.png")
            
            # 3. Register
            page.goto("http://localhost:5173/register")
            page.wait_for_timeout(1000)
            page.screenshot(path="screenshot_register.png")
            
            # 4. Dashboard (Mock login since we don't have db state)
            page.fill("input[placeholder='Enter Fullname']", "Shanmukh Rao")
            page.fill("input[placeholder='Enter Your Email']", "shanmukh.act@gmail.com")
            page.fill("input[placeholder='Enter Mobile Number']", "9876543210")
            page.fill("input[placeholder='Enter Password']", "Password@123")
            page.fill("input[placeholder='Enter City']", "Hyderabad")
            page.click("button[type='submit']")
            page.wait_for_timeout(3000)
            
            page.goto("http://localhost:5173/login")
            page.fill("input[type='email']", "shanmukh.act@gmail.com")
            page.fill("input[type='password']", "Password@123")
            page.click("button[type='submit']")
            page.wait_for_timeout(3000)
            
            page.goto("http://localhost:5173/dashboard")
            page.wait_for_timeout(2000)
            page.screenshot(path="screenshot_dashboard.png")
            
            page.goto("http://localhost:5173/dashboard/send")
            page.wait_for_timeout(2000)
            page.screenshot(path="screenshot_send_money.png")
            
        except Exception as e:
            print("Screenshot capture failed, but continuing with dummy files...", e)
            for name in ['home', 'login', 'register', 'dashboard', 'send_money']:
                if not os.path.exists(f"screenshot_{name}.png"):
                    with open(f"screenshot_{name}.png", "wb") as f:
                        pass
                        
        print("Generating Markdown content...")
        
        markdown_content = f"""
# PROJECT REPORT ON
# "ShanzzPay: Next-Generation Global Payment Gateway"

<br><br><br>
This report Submitted in partial fulfillment of the Requirements for the Award of the Degree in
**BACHELOR OF COMPUTER APPLICATIONS**

<br><br>
**Submitted by**
**Shanmukh Rao**

**Under the guidance of**
**Faculty of Computer Science**
**(Academy for Career in Technology - ACT)**

<div style="page-break-after: always;"></div>

## DECLARATION
I hereby declare that the project entitled "ShanzzPay: Next-Generation Global Payment Gateway" done at Academy for Career in Technology (ACT), is a result of project work done by me.

<div style="text-align: right; margin-top: 50px;">
**Shanmukh Rao**
</div>

<div style="page-break-after: always;"></div>

## ACKNOWLEDGMENT
Any achievement, be it scholastic or otherwise does not depend solely on the individual efforts but on the guidance, encouragement and cooperation of intellectuals, elders and friends. I would like to express my hearty gratitude to my mentors at the Academy for Career in Technology for providing permission and facilities to conduct this project.

<div style="text-align: right; margin-top: 50px;">
**Shanmukh Rao**
</div>

<div style="page-break-after: always;"></div>

## TABLE OF CONTENTS
1. **ABSTRACT**
2. **INTRODUCTION**
3. **LITERATURE SURVEY & SYSTEM ANALYSIS**
   - Existing System & Drawbacks
   - Proposed System & Advantages
4. **SYSTEM REQUIREMENTS & SPECIFICATIONS**
   - Hardware & Software Requirements
   - Modules Description
5. **SYSTEM DESIGN & UML DIAGRAMS**
   - Client-Server Architecture
   - Different Roles
6. **DATABASE DESIGN & ER DIAGRAMS**
7. **IMPLEMENTATION & TECHNOLOGY STACK**
   - MERN Stack Breakdown
   - Sample Code Walkthrough
8. **SYSTEM SCREENSHOTS**
9. **CONCLUSION & FUTURE SCOPE**
10. **REFERENCES**

<div style="page-break-after: always;"></div>

## 1. ABSTRACT
The **ShanzzPay Payment Gateway** is a modern, high-performance web-based application designed to facilitate seamless, secure, and rapid financial transactions locally and internationally. The platform bridges the gap between traditional banking infrastructure and modern user expectations by providing a simulated digital wallet environment.

Users can securely register, maintain a multi-currency wallet, add funds, withdraw to bank accounts, and transfer money instantly. The system leverages the MERN stack (MongoDB, Express, React, Node.js) to deliver real-time metrics, downloadable PDF transaction statements, and highly responsive user interfaces. 

Unique features of ShanzzPay include:
- **Instant Simulated Escrow Mechanism**: Holding funds securely for unregistered recipients.
- **Real-Time Dynamic Graphing**: Utilizing Recharts to reconstruct historical balances on the fly.
- **Client-Side PDF Generation**: Eliminating server load by generating formatted financial statements entirely in the browser using `jspdf`.
- **Multi-Currency Support**: Enabling users to hold balances in USD, EUR, GBP, and INR without conversion delays.

<div style="page-break-after: always;"></div>

## 2. INTRODUCTION
In an increasingly digitized world, the ability to transfer money quickly, securely, and transparently is paramount. Traditional banking networks, particularly for international wires (like SWIFT), are notoriously slow and burdened with hidden markup fees.

**ShanzzPay** was developed to demonstrate a modern alternative. It acts as a comprehensive financial operating system for individuals, providing instantaneous domestic transfers and lightning-fast international settlements via a simulated local-payout model. By maintaining local liquidity pools, ShanzzPay bypasses cross-border hurdles entirely.

<div style="page-break-after: always;"></div>

## 3. LITERATURE SURVEY & SYSTEM ANALYSIS

### Existing System
In existing traditional systems:
- International transfers rely on the SWIFT network, taking 3-5 business days.
- Banks often hide fees inside inflated exchange rates rather than offering mid-market rates.
- Generating financial statements often requires formal requests or batch processing overnight.

### Drawbacks of Existing System
- High latency in cross-border settlements.
- Lack of transparency in currency conversion.
- Outdated user interfaces that do not provide real-time analytical feedback to the user.
- Security mechanisms that rely on weak static passwords without modern MFA alternatives.

### Proposed System
The **ShanzzPay** platform proposes a real-time, web-based solution where:
- Users can instantly fund their wallets using simulated Card, UPI, or NetBanking methods.
- Peer-to-peer transfers are executed in milliseconds.
- Analytics and historical balance graphs are rendered instantly without backend caching.
- Escrow mechanisms securely hold funds sent to non-registered users until they join the platform.

### Advantages of Proposed System
- **Speed**: Transactions are processed asynchronously and reflected in the UI immediately.
- **Transparency**: Uses real-time mid-market exchange rates with zero markup.
- **Security**: Employs bcrypt for password hashing and JWT (JSON Web Tokens) for secure session management.
- **UX Excellence**: Features a highly polished, responsive interface with Dark Mode support and Framer Motion micro-animations.

<div style="page-break-after: always;"></div>

## 4. SYSTEM REQUIREMENTS & SPECIFICATIONS

### Hardware Requirements
- **Processor**: Intel Core i3 or equivalent (minimum)
- **RAM**: 4 GB (8 GB recommended for development)
- **Storage**: 256 GB SSD
- **Monitor**: 15-inch LED (1080p resolution)

### Software Requirements
- **Operating System**: Windows, macOS, or Linux
- **Frontend Environment**: React.js (Vite build tool)
- **Backend Environment**: Node.js & Express.js
- **Database**: MongoDB (WiredTiger Engine)
- **Web Browser**: Google Chrome or Safari

### Modules Description

#### 1. Authentication Module
Handles secure user onboarding. Validates emails, hashes passwords securely using bcrypt, and issues JWTs for stateless session verification.

#### 2. Wallet & Transactions Module
The core engine of ShanzzPay. It handles deposits, withdrawals, and peer-to-peer transfers. It includes extensive validation to prevent overdrafts and unauthorized access.

#### 3. Real-Time Analytics Module
Calculates net daily changes and reconstructs end-of-day balances over the past 7 days to render dynamic SVGs and charts on the user dashboard.

#### 4. Statement Generation Module
A purely client-side module that interfaces with the backend to fetch transaction history, filters it by date and type, and formats it into a downloadable PDF document using `jspdf`.

<div style="page-break-after: always;"></div>

## 5. SYSTEM DESIGN & UML DIAGRAMS

### Architecture Overview
ShanzzPay follows a classic **Client-Server Architecture** utilizing the **MERN** stack.
- The **Client** is a React Single Page Application (SPA) that manages its own state and routing.
- The **Server** is a RESTful Express.js API that receives JSON payloads, authenticates them, and processes business logic.
- The **Database** is a NoSQL document store (MongoDB) providing highly flexible and scalable data persistence.

### Different Roles
1. **User**: Can register, manage wallet balances, send/receive money, and download statements.
2. **Admin**: Can view system-wide transaction volume, manage user accounts, and resolve escrow disputes.

<div style="page-break-after: always;"></div>

## 6. DATABASE DESIGN
ShanzzPay utilizes MongoDB, storing data in highly flexible BSON documents.

### Key Collections

**1. `users` Collection**
- `_id`: ObjectId
- `name`: String
- `email`: String (Unique)
- `password`: String (Hashed)
- `balance`: Number
- `wallets`: Object (USD, EUR, GBP)

**2. `transactions` Collection**
- `_id`: ObjectId
- `userId`: ObjectId (Ref to User)
- `name`: String (Recipient/Sender Name)
- `type`: Enum ('Money Sent', 'Money Received', 'Deposit', 'Withdrawal')
- `amount`: Number
- `status`: Enum ('Success', 'Pending', 'Failed')
- `date`: DateTime

<div style="page-break-after: always;"></div>

## 7. IMPLEMENTATION & EXAMPLE CODE

### Example: Client-Side PDF Generation
This unique feature saves server bandwidth by compiling the PDF locally in the browser:

```javascript
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const handleDownload = async () => {{
  const res = await api.get('/transactions', {{ params: {{ limit: 5000 }} }});
  const filteredTx = res.data.filter(tx => new Date(tx.date) >= startDate);

  const doc = new jsPDF();
  doc.text('Shanzzpay - Transaction Statement', 14, 22);

  const tableData = filteredTx.map(tx => [
    new Date(tx.date).toLocaleDateString(),
    tx.name, tx.type, tx.status, `₹${{Math.abs(tx.amount)}}`
  ]);

  autoTable(doc, {{
    startY: 50,
    head: [['Date', 'Details', 'Category', 'Status', 'Amount']],
    body: tableData
  }});

  doc.save('Statement.pdf');
}};
```

<div style="page-break-after: always;"></div>

## 8. SYSTEM SCREENSHOTS

### 1. Home Page
*The landing page featuring modern typography and marketing highlights.*
<br>
<img src="file://{os.getcwd()}/screenshot_home.png" style="width: 100%; max-width: 800px;">

### 2. Login Page
*Secure authentication portal.*
<br>
<img src="file://{os.getcwd()}/screenshot_login.png" style="width: 100%; max-width: 800px;">

### 3. User Dashboard
*Displays real-time analytics, recent transactions, and dynamic balance graphing.*
<br>
<img src="file://{os.getcwd()}/screenshot_dashboard.png" style="width: 100%; max-width: 800px;">

### 4. Send Money
*Interface for executing instant domestic and international transfers.*
<br>
<img src="file://{os.getcwd()}/screenshot_send_money.png" style="width: 100%; max-width: 800px;">

<div style="page-break-after: always;"></div>

## 9. CONCLUSION & FUTURE SCOPE

### Conclusion
The ShanzzPay project successfully demonstrates a highly scalable, secure, and modern financial web application. By shifting heavy processing (like PDF generation and complex data visualization) to the client side, the system ensures minimal server latency. The implementation of robust JWT authentication and atomic database operations ensures data integrity, making it a viable prototype for a real-world fintech startup.

### Future Scope
As the technology evolves, ShanzzPay can be expanded in several directions:
1. **Live Payment Gateway Integration**: Connecting the simulated environment to actual Stripe or Razorpay APIs for live money movement.
2. **Mobile Application**: Utilizing React Native to deploy the platform to iOS and Android devices.
3. **Machine Learning**: Integrating predictive analytics to monitor spending habits and detect anomalous/fraudulent transaction patterns in real-time.

<div style="page-break-after: always;"></div>

## 10. REFERENCES
1. React Documentation: https://reactjs.org/docs/getting-started.html
2. Express.js Guide: https://expressjs.com/
3. MongoDB Manual: https://docs.mongodb.com/manual/
4. Recharts Library: https://recharts.org/en-US
5. jsPDF Documentation: https://artskydj.github.io/jsPDF/docs/jsPDF.html
6. Node.js Design Patterns - Mario Casciaro (Book)
7. Fullstack React - Accomazzo, Ari (Book)

"""
        
        with open("document.md", "w") as f:
            f.write(markdown_content)
            
        print("Converting to PDF via Playwright...")
        html_body = markdown.markdown(markdown_content, extensions=['tables'])
        
        html_full = f"""
        <html>
        <head>
        <style>
            body {{ font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; margin: 40px; padding: 20px; }}
            h1, h2, h3 {{ color: #10182b; }}
            h1 {{ text-align: center; margin-top: 100px; font-size: 32px; }}
            h2 {{ border-bottom: 2px solid #f59e0b; padding-bottom: 10px; margin-top: 40px; page-break-after: avoid; }}
            pre {{ background: #f8f9fa; padding: 15px; border-radius: 8px; border: 1px solid #e0e0e0; font-size: 14px; white-space: pre-wrap; }}
            code {{ font-family: monospace; }}
            img {{ border: 1px solid #ddd; border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.1); margin-bottom: 20px; display: block; margin-left: auto; margin-right: auto; max-width: 100%; }}
            ul {{ margin-bottom: 20px; }}
            li {{ margin-bottom: 8px; font-size: 16px; }}
            p {{ font-size: 16px; }}
        </style>
        </head>
        <body>
        {html_body}
        </body>
        </html>
        """
        
        with open("document.html", "w") as f:
            f.write(html_full)
            
        # Render HTML to PDF using Playwright
        page.set_content(html_full, wait_until="networkidle")
        page.pdf(path="ShanzzPay_Project_Report.pdf", format="A4", margin={"top": "1in", "right": "1in", "bottom": "1in", "left": "1in"})
        print("Successfully generated ShanzzPay_Project_Report.pdf!")
        
        browser.close()

if __name__ == "__main__":
    generate_pdf()
