# AI-Powered Expense Reimbursement Approval System

An intelligent expense reimbursement management system that automates expense validation, receipt processing, and manager approval workflows using Artificial Intelligence.

## 🌐 Live Demo

**Live Application:** https://ai-expense-reimbursement-system.vercel.app/

**Backend API:** https://ai-expense-reimbursement-system.onrender.com/


## 📌 Project Overview

The AI Expense Reimbursement Approval System is a web-based application designed to simplify and automate employee expense reimbursement processes.

Employees can submit reimbursement requests with receipts. The system extracts receipt information, validates expenses against company policies using Gemini AI and RAG, detects duplicate receipts, and processes approval workflows using LangGraph.

Managers can review submitted claims, view receipts, and approve or reject reimbursement requests.

## ✨ Key Features

### 👨‍💼 Employee Features
- Employee registration and login.
- Submit expense reimbursement requests.
- Upload PDF and image receipts.
- Automatic receipt text extraction using OCR.
- View reimbursement history and status.
- Track approval or rejection notifications.
- Update profile and change password.

### 🤖 AI-Powered Features
- AI-based expense policy validation using Gemini.
- Retrieval-Augmented Generation (RAG) for company expense policy retrieval.
- Automatic receipt text extraction.
- Duplicate receipt detection using SHA-256 hashing.
- Intelligent reimbursement approval workflow using LangGraph.

### 👨‍💻 Manager Features
- Manager authentication.
- View employee reimbursement requests.
- Review expense details and uploaded receipts.
- Approve or reject reimbursement claims.
- Monitor reimbursement statuses.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| AI Integration | Google Gemini AI |
| AI Workflow | LangChain, LangGraph |
| RAG | Retrieval-Augmented Generation |
| Receipt Processing | Tesseract.js, pdf-parse |
| Authentication | JWT, bcryptjs |
| File Storage | Cloudinary |
| API Communication | Axios |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Version Control | Git, GitHub |

## 🏗️ System Architecture

```text
             Employee / Manager
                     |
                     v
             React Frontend
                 (Vercel)
                     |
                     v
              Express REST API
                 (Render)
                     |
          +----------+----------+
          |          |          |
          v          v          v
       MongoDB    Gemini AI  Cloudinary
       Atlas      + RAG      Receipt Storage
                     |
                     v
                  LangGraph
              Approval Workflow
                     |
                     v
              Manager Decision
                     |
                     v
             Reimbursement Status
```

## 🔄 Application Workflow

1. Employee registers and logs into the application.
2. Employee submits an expense reimbursement request with a receipt.
3. Receipt information is extracted using OCR or PDF text extraction.
4. Duplicate receipts are checked using SHA-256 hashing.
5. Gemini AI validates the expense against company policies using retrieved policy information.
6. LangGraph manages the reimbursement processing workflow.
7. Manager reviews the reimbursement request.
8. Manager approves or rejects the claim.
9. Employee can track the updated reimbursement status.

## 📂 Project Structure

```text
AI-Expense-Reimbursement-System/
│
├── client/
│   └── myapp/
│       ├── public/
│       └── src/
│           ├── assets/
│           ├── pages/
│           ├── services/
│           ├── App.jsx
│           ├── App.css
│           └── index.css
│
├── server/
│   ├── config/
│   ├── data/
│   ├── graph/
│   ├── middleware/
│   ├── rag/
│   ├── routes/
│   ├── scripts/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
└── README.md
```

## ⚙️ Local Installation and Setup

### Prerequisites

- Node.js
- MongoDB Atlas account
- Google Gemini API key
- Cloudinary account

### 1. Clone the Repository

```bash
git clone https://github.com/Narasimha-Naidu-Madireddy/AI-Expense-Reimbursement-System.git
cd AI-Expense-Reimbursement-System
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=3001
MONGO_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
JWT_SECRET=your_jwt_secret
MANAGER_EMAIL=your_manager_email
MANAGER_PASSWORD=your_manager_password
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client/myapp
npm install
```

Create a `.env` file inside `client/myapp`:

```env
VITE_API_URL=http://localhost:3001/api
```

Start the frontend:

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:5173
```

## 🚀 Deployment

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Receipt Storage | Cloudinary |

## 🔐 Security

- JWT-based authentication.
- Password hashing using bcryptjs.
- Environment variables for sensitive credentials.
- Role-based employee and manager access.
- Duplicate receipt detection.

**Note:** Never commit `.env` files, API keys, database credentials, or passwords to GitHub.

## 👨‍💻 Developer

**Narasimha Naidu Madireddy**

- GitHub: https://github.com/Narasimha-Naidu-Madireddy

---

⭐ If you find this project interesting, consider giving this repository a star!