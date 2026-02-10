# 🛡️ Autonomous Insurance Claims Processing Agent

A production-grade full-stack application that automates insurance claims processing using AI-powered document extraction and intelligent routing.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Usage Guide](#usage-guide)
- [Project Structure](#project-structure)
- [Security Features](#security-features)
- [Testing](#testing)
- [Deployment](#deployment)
- [Contributing](#contributing)

## ✨ Features

### Core Functionality
- **Automated Document Processing**: Extract key fields from FNOL (First Notice of Loss) documents in PDF/TXT formats
- **Intelligent Field Extraction**: Automatically identifies and extracts:
  - Policy Information (Policy Number, Policyholder Name, Effective Dates)
  - Incident Details (Date, Time, Location, Description)
  - Involved Parties (Claimant, Third Parties, Contact Details)
  - Asset Information (Type, ID, Estimated Damage)
- **Smart Routing**: Automatically routes claims based on business rules:
  - Fast-track: Claims under ₹25,000
  - Manual Review: High-value claims or missing fields
  - Investigation: Fraud indicators detected
  - Specialist Queue: Injury/liability claims
- **Validation**: Identifies missing or inconsistent fields
- **Real-time Processing**: Instant claim processing with visual feedback

### User Features
- **Secure Authentication**: JWT-based authentication with role-based access
- **Dashboard**: Modern, responsive UI for claim management
- **Claims History**: View all processed claims with status tracking
- **File Upload**: Drag-and-drop interface for FNOL documents
- **Detailed Results**: Comprehensive processing results with extracted data

## 🚀 Tech Stack

### Backend
- **Node.js** & **Express.js**: Server framework
- **MongoDB**: Database with Mongoose ODM
- **JWT**: Authentication and authorization
- **Multer**: File upload handling
- **pdf-parse**: PDF document parsing
- **bcryptjs**: Password hashing
- **Helmet**: Security headers
- **Express Rate Limit**: API rate limiting
- **Winston**: Logging
- **Compression**: Response compression

### Frontend
- **React 18**: UI framework
- **React Router v6**: Client-side routing
- **Axios**: HTTP client
- **React Icons**: Icon library
- **React Toastify**: Toast notifications
- **Context API**: State management

## 🏗️ System Architecture

```
┌─────────────────┐
│   React Client  │
│   (Port 3000)   │
└────────┬────────┘
         │
         │ HTTP/REST
         │
┌────────▼────────┐
│  Express Server │
│   (Port 5000)   │
├─────────────────┤
│  - Auth Routes  │
│  - Claim Routes │
│  - JWT Middleware│
│  - File Upload  │
└────────┬────────┘
         │
         │ Mongoose
         │
┌────────▼────────┐
│    MongoDB      │
│   - Users       │
│   - Claims      │
└─────────────────┘
```

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd insurance-claims-agent
```

### Step 2: Install Backend Dependencies
```bash
npm install
```

### Step 3: Install Frontend Dependencies
```bash
cd client
npm install
cd ..
```

### Step 4: Configure Environment Variables
```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your configuration
# Important: Change JWT_SECRET in production!
```

### Step 5: Start MongoDB
```bash
# Make sure MongoDB is running
# For local installation:
mongod

# For MongoDB Atlas:
# Use the connection string in .env
```

## ⚙️ Configuration

### Environment Variables

Edit `.env` file:

```env
# Server
PORT=5000
NODE_ENV=production

# Database
MONGODB_URI=mongodb://localhost:27017/insurance_claims
# For MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/insurance_claims

# JWT
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d

# File Upload
MAX_FILE_SIZE=10485760  # 10MB
UPLOAD_PATH=./uploads

# Rate Limiting
RATE_LIMIT_WINDOW=15  # minutes
RATE_LIMIT_MAX=100    # requests per window

# Business Rules
FAST_TRACK_THRESHOLD=25000  # Amount in ₹

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5000
```

### MongoDB Setup Options

#### Option 1: Local MongoDB
```bash
# Install MongoDB locally
# Start MongoDB service
mongod
```

#### Option 2: MongoDB Atlas (Cloud)
1. Create account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Get connection string
4. Update MONGODB_URI in .env

## 🏃 Running the Application

### Development Mode

#### Option 1: Run Backend and Frontend Separately
```bash
# Terminal 1 - Backend
npm run dev

# Terminal 2 - Frontend
cd client
npm start
```

#### Option 2: Run Both Concurrently
```bash
npm run dev-full
```

### Production Mode

```bash
# Build frontend
cd client
npm run build
cd ..

# Start server
npm start
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}

Response: 201 Created
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response: 200 OK
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { ... }
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": { ... }
}
```

### Claims Endpoints

#### Process Claim (Upload FNOL)
```http
POST /api/claims/process
Authorization: Bearer <token>
Content-Type: multipart/form-data

document: <file.pdf or file.txt>

Response: 201 Created
{
  "success": true,
  "data": {
    "claim": { ... },
    "extractedFields": { ... },
    "validation": {
      "missingFields": [],
      "inconsistentData": [],
      "isValid": true
    },
    "routing": {
      "route": "fast-track",
      "reason": "Estimated damage (₹15000) is below fast-track threshold"
    }
  }
}
```

#### Get All Claims
```http
GET /api/claims
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "count": 10,
  "data": [ ... ]
}
```

#### Get Single Claim
```http
GET /api/claims/:id
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": { ... }
}
```

#### Update Claim
```http
PUT /api/claims/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "approved",
  "notes": "Additional information"
}

Response: 200 OK
{
  "success": true,
  "data": { ... }
}
```

#### Delete Claim
```http
DELETE /api/claims/:id
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {}
}
```

#### Add Note to Claim
```http
POST /api/claims/:id/notes
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "Follow-up required"
}

Response: 200 OK
{
  "success": true,
  "data": { ... }
}
```

#### Get Statistics (Admin Only)
```http
GET /api/claims/stats
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "statusStats": [ ... ],
    "routingStats": [ ... ]
  }
}
```

## 📖 Usage Guide

### 1. Register an Account
- Navigate to http://localhost:3000/register
- Fill in your details
- Click "Register"

### 2. Login
- Go to http://localhost:3000/login
- Enter your credentials
- Click "Login"

### 3. Process a Claim
- Click "Choose FNOL Document"
- Select a PDF or TXT file
- Click "Process Claim"
- View the extraction results

### 4. View Claims
- See all your processed claims in the dashboard
- Click on any claim for details

## 📁 Project Structure

```
insurance-claims-agent/
├── config/
│   └── db.js                 # Database configuration
├── controllers/
│   ├── authController.js     # Authentication logic
│   └── claimsController.js   # Claims processing logic
├── middleware/
│   ├── auth.js              # JWT authentication middleware
│   ├── error.js             # Error handling middleware
│   └── upload.js            # File upload middleware
├── models/
│   ├── User.js              # User model
│   └── Claim.js             # Claim model
├── routes/
│   ├── auth.js              # Authentication routes
│   └── claims.js            # Claims routes
├── utils/
│   └── documentParser.js    # Document parsing utility
├── client/                  # React frontend
│   ├── public/
│   └── src/
│       ├── components/
│       │   └── PrivateRoute.js
│       ├── context/
│       │   └── AuthContext.js
│       ├── pages/
│       │   ├── Login.js
│       │   ├── Register.js
│       │   ├── Dashboard.js
│       │   ├── Auth.css
│       │   └── Dashboard.css
│       ├── services/
│       │   └── claimsService.js
│       ├── App.js
│       ├── index.js
│       └── index.css
├── uploads/                 # Uploaded files (auto-created)
├── logs/                    # Log files (auto-created)
├── .env                     # Environment variables
├── .env.example            # Example environment file
├── .gitignore
├── package.json
├── server.js               # Entry point
└── README.md
```

## 🔒 Security Features

### Implemented Security Measures
1. **JWT Authentication**: Secure token-based authentication
2. **Password Hashing**: bcrypt with salt rounds
3. **Helmet**: Security headers
4. **Rate Limiting**: Prevents brute force attacks
5. **CORS**: Configurable cross-origin resource sharing
6. **Input Validation**: Express-validator for request validation
7. **File Type Validation**: Only PDF and TXT files allowed
8. **File Size Limits**: Configurable upload limits
9. **Role-Based Access Control**: Admin/User/Agent roles
10. **Secure Headers**: XSS protection, no-sniff, etc.

### Security Best Practices
- Change JWT_SECRET in production
- Use HTTPS in production
- Keep dependencies updated
- Use environment variables for sensitive data
- Implement proper logging and monitoring
- Regular security audits

## 🧪 Testing

### Sample FNOL Documents
Create test documents with the following structure:

```
AUTOMOBILE LOSS NOTICE

POLICY NUMBER: POL-2024-001
POLICYHOLDER NAME: John Doe
EFFECTIVE DATES: 01/01/2024 - 12/31/2024

INCIDENT INFORMATION:
DATE OF LOSS: 02/08/2024
TIME: 2:30 PM
LOCATION: 123 Main Street, Mumbai
DESCRIPTION: Rear-end collision at traffic light

CLAIMANT: John Doe
CONTACT: john@example.com

VEHICLE INFORMATION:
ASSET TYPE: Vehicle
VIN: 1HGBH41JXMN109186
ESTIMATED DAMAGE: ₹15,000
```

### Manual Testing
```bash
# Test authentication
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'

# Test file upload (after getting token)
curl -X POST http://localhost:5000/api/claims/process \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "document=@sample_fnol.pdf"
```

## 🚀 Deployment

### Option 1: Heroku
```bash
# Install Heroku CLI
heroku create your-app-name
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your_secret
heroku config:set MONGODB_URI=your_mongodb_uri
git push heroku main
```

### Option 2: DigitalOcean
1. Create a droplet
2. Install Node.js and MongoDB
3. Clone repository
4. Configure environment variables
5. Use PM2 for process management
```bash
npm install -g pm2
pm2 start server.js
pm2 startup
pm2 save
```

### Option 3: Docker
```dockerfile
# Create Dockerfile (not included in this version)
# Build and run with Docker Compose
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Commit with clear messages
6. Push to your fork
7. Create a pull request

## 📝 License

This project is licensed under the MIT License.

## 👨‍💻 Author

**Sumit Kumar**

## 🙏 Acknowledgments

- Assignment provided by Bhoomi Dasa (Senior Recruitment Consultant)
- Built for Synapx recruitment process
- Inspired by real-world insurance claims processing systems

## 📞 Support

For questions or issues:
1. Check the documentation
2. Review existing issues
3. Create a new issue with details

## 🔄 Version History

- v1.0.0 (Feb 2024) - Initial production release
  - Full FNOL processing
  - JWT authentication
  - Intelligent routing
  - Modern React UI
  - Comprehensive documentation

---

**Made with ❤️ for Synapx Recruitment Assignment**
