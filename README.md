# FadeSafe – Warranty Proof That Doesn't Fade

FadeSafe is a digital warranty and purchase record management platform that helps customers and sellers securely maintain purchase records, track product warranties, and manage product complaints in one place.

Sellers can issue digital receipts with QR codes, customers can access their warranty information, communicate with sellers about complaints, and submit older purchase bills for verification.

![FadeSafe homepage preview](docs/images/fadesafe-homepage.png)

## Features

- **User Authentication:** Separate customer and seller accounts with Clerk authentication.
- **Digital Receipts:** Sellers can create digital receipts containing customer, product, purchase, and warranty details.
- **QR Code Integration:** QR-enabled receipts make it easier to access digital purchase and warranty records.
- **Warranty Tracking:** Customers can view their registered products and warranty information.
- **Old Bill Upload:** Customers can upload images of previously purchased bills for review.
- **OCR-assisted Data Extraction:** Tesseract.js helps extract information from uploaded bill images.
- **Seller Verification:** Sellers can review submitted old bills and their details.
- **Complaint Management:** Customers can submit product complaints and communicate with sellers.
- **Complaint Status Updates:** Customers can track the status of their complaints and view seller responses.
- **AI-assisted Complaint Drafting:** Optional Groq integration helps customers draft complaint messages.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Authentication | Clerk |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| OCR | Tesseract.js |
| AI Integration | Groq API |
| QR Code | qrcode.react |
| Icons | Lucide React |
| Testing | Vitest, Node.js Test Runner |

## Project Structure

```text
FadeSafe/
├── backend/
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── docs/
│   └── images/
│       └── fadesafe-homepage.png
├── frontend/
│   ├── public/assets/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Requirements

Before running the project, make sure you have:

- Node.js and npm installed.
- Node.js `20.19+` or `22.12+` (required by the installed Vite version).
- A MongoDB database and connection URI.
- A Clerk application with frontend and backend API keys.
- A Groq API key (optional, for AI-assisted complaint drafting).

## Clone the Repository

```bash
git clone https://github.com/bhoomichhabria23/FadeSafe.git
cd FadeSafe
```

## Configuration

### 1. Backend Environment Variables

Create a `.env` file inside the `backend` directory.

Copy the example configuration:

```bash
cd backend
cp .env.example .env
cd ..
```

Add the following environment variables:

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB connection URI |
| `CLERK_PUBLISHABLE_KEY` | Yes | Clerk publishable key |
| `CLERK_SECRET_KEY` | Yes | Clerk secret key |
| `PORT` | No | Backend port (default: 5000) |
| `FRONTEND_ORIGINS` | No | Comma-separated allowed frontend origins |
| `GROQ_API_KEY` | Yes | Groq API key for AI complaint drafting |
| `GROQ_MODEL` | Yes | Groq model name (default: openai/gpt-oss-20b) |

### 2. Frontend Environment Variables

Create a `.env` file inside the `frontend` directory.

Add:

```dotenv
VITE_CLERK_PUBLISHABLE_KEY=<your_clerk_publishable_key>
```

`VITE_API_BASE_URL` is optional. For local development, the frontend uses the Vite proxy to communicate with the backend.

For a separately hosted backend, configure:

```dotenv
VITE_API_BASE_URL=<your_backend_url>
```

**Important:** Never commit `.env` files or expose your Clerk secret key in frontend configuration.

## Installation and Setup

### 1. Start the Backend

Open a terminal:

```bash
cd backend
npm install
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

### 2. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on:

```text
http://localhost:5173
```

Open the frontend URL in your browser to access FadeSafe.

### 3. Backend Health Check

To check whether the backend is running and MongoDB is connected, visit:

```text
http://localhost:5000/api/health
```

## Tests and Code Quality

### Backend Tests

```bash
cd backend
npm test
```

### Frontend Tests

```bash
cd frontend
npm test
```

### Linting

```bash
cd frontend
npm run lint
```

### Production Build

```bash
cd frontend
npm run build
```

## Future Improvements

- Automated warranty expiry reminders through email.
- Improved receipt scanning and data extraction.
- Additional warranty management capabilities.

## Contributors

**Code Queens**

- [Prachi Lund](https://github.com/prachilund22)
- [Bhoomi Chhabria](https://github.com/bhoomichhabria23)

---

*FadeSafe – Keep your purchase proof safe, before it fades.*