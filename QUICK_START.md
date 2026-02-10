# 🚀 Quick Start Guide

Get up and running with the Insurance Claims Processing Agent in 5 minutes!

## Prerequisites

Before you begin, make sure you have:
- ✅ Node.js 14+ installed ([Download](https://nodejs.org/))
- ✅ MongoDB installed locally OR MongoDB Atlas account ([Sign up](https://www.mongodb.com/cloud/atlas))
- ✅ Git installed

## Installation (5 Steps)

### 1️⃣ Extract the Project

```bash
unzip insurance-claims-agent.zip
cd insurance-claims-agent
```

### 2️⃣ Run Setup Script

```bash
# Make script executable (Linux/Mac)
chmod +x setup.sh
./setup.sh

# Or manually install
npm install
cd client && npm install && cd ..
```

### 3️⃣ Configure Environment

```bash
# The .env file is already created with default values
# For production, update these values:

# Edit .env file
nano .env  # or use any text editor

# IMPORTANT: Change these values:
# - MONGODB_URI (if using MongoDB Atlas)
# - JWT_SECRET (use a strong random string)
```

### 4️⃣ Start MongoDB

**Option A: Local MongoDB**
```bash
# Start MongoDB service
mongod
# Or on Linux with systemd:
sudo systemctl start mongod
```

**Option B: MongoDB Atlas**
```bash
# Just update MONGODB_URI in .env with your Atlas connection string
# Example:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/insurance_claims
```

### 5️⃣ Run the Application

**Development Mode (Recommended for testing):**

```bash
# Terminal 1 - Start Backend
npm run dev

# Terminal 2 - Start Frontend
cd client
npm start
```

**OR use a single command:**

```bash
npm run dev-full
```

## 🎯 Access the Application

Once running, open your browser:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/api/health

## 📝 First Steps

### 1. Register an Account

1. Open http://localhost:3000
2. Click "Register here"
3. Fill in:
   - Name: Your Name
   - Email: your.email@example.com
   - Password: your_password (min 6 characters)
4. Click "Register"

### 2. Process Your First Claim

1. After login, you'll see the dashboard
2. Click "Choose FNOL Document"
3. Upload the provided `sample_fnol.txt` file
4. Click "Process Claim"
5. View the extracted data and routing decision!

## 🧪 Test with Sample Data

A sample FNOL document (`sample_fnol.txt`) is included. You can:

1. **Use the provided sample:**
   - Upload `sample_fnol.txt` directly

2. **Create your own test file:**
   - Create a `.txt` file with this format:

```text
AUTOMOBILE LOSS NOTICE

POLICY NUMBER: POL-2024-12345
POLICYHOLDER NAME: John Doe
EFFECTIVE DATES: 01/01/2024 - 12/31/2024

INCIDENT INFORMATION:
DATE OF LOSS: 02/08/2024
TIME: 2:30 PM
LOCATION: Main Street, City
DESCRIPTION: Rear-end collision at traffic signal

ESTIMATED DAMAGE: ₹15,000
```

## 📊 Understanding the Results

After processing, you'll see:

### Extracted Fields
- **Policy Information**: Policy number, policyholder name
- **Incident Details**: Date, time, location, description
- **Asset Information**: Damage estimate

### Routing Decision
- **Fast-Track** (₹ < 25,000): Automated processing
- **Manual Review**: Missing fields or high value
- **Investigation**: Fraud indicators detected
- **Specialist Queue**: Injury/liability claims

### Validation
- **Missing Fields**: Required data not found
- **Inconsistent Data**: Data quality issues

## 🔑 Default Login Credentials

After registration, you can create multiple test accounts:

```
Email: test@example.com
Password: test123456

Email: admin@example.com  
Password: admin123456
```

## 📚 Next Steps

1. **Read Full Documentation**: Check `README.md` for detailed information
2. **API Testing**: See `API_DOCUMENTATION.md` for all endpoints
3. **Deployment**: Read `DEPLOYMENT.md` when ready to deploy
4. **Customize**: Modify business rules in `utils/documentParser.js`

## 🛠️ Common Commands

```bash
# Start backend only
npm run dev

# Start frontend only
cd client && npm start

# Build frontend for production
cd client && npm run build

# Start production server
npm start

# View logs
tail -f logs/combined.log

# Check MongoDB connection
mongosh mongodb://localhost:27017/insurance_claims
```

## ⚡ Quick Troubleshooting

### Port Already in Use
```bash
# Kill process on port 5000
kill -9 $(lsof -ti:5000)

# Kill process on port 3000
kill -9 $(lsof -ti:3000)
```

### MongoDB Connection Error
```bash
# Check if MongoDB is running
sudo systemctl status mongod

# Start MongoDB
sudo systemctl start mongod
```

### Dependencies Issues
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Same for frontend
cd client
rm -rf node_modules package-lock.json
npm install
```

## 🎨 UI Preview

```
┌─────────────────────────────────────┐
│  🛡️ Insurance Claims Agent         │
│  Welcome, User Name      [Logout]   │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│  Process New Claim                  │
│  [Choose FNOL Document (PDF/TXT)]   │
│  [Process Claim]                    │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│  Recent Claims                      │
│  ┌───────────────┬──────────────┐  │
│  │ POL-2024-001  │ Fast-Track   │  │
│  │ John Doe      │ ₹15,000      │  │
│  └───────────────┴──────────────┘  │
└─────────────────────────────────────┘
```

## 📞 Need Help?

- **Documentation**: Read `README.md`
- **API Reference**: Check `API_DOCUMENTATION.md`
- **Issues**: Create an issue on the repository

## ✅ Verification Checklist

After setup, verify:

- [ ] Backend runs on port 5000
- [ ] Frontend runs on port 3000
- [ ] MongoDB connection successful
- [ ] Can register new user
- [ ] Can login successfully
- [ ] Can upload FNOL document
- [ ] Claims appear in dashboard

## 🎉 Success!

You're all set! The Insurance Claims Processing Agent is now running.

**Happy Testing! 🚀**

---

**Time to complete**: ~5 minutes
**Difficulty**: Easy
**Support**: Contact via repository issues
