# Deployment Guide

This guide covers multiple deployment options for the Insurance Claims Processing Agent.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Environment Configuration](#environment-configuration)
3. [MongoDB Setup](#mongodb-setup)
4. [Deployment Options](#deployment-options)
   - [Heroku](#option-1-heroku)
   - [DigitalOcean](#option-2-digitalocean)
   - [AWS](#option-3-aws)
   - [Docker](#option-4-docker)
5. [Post-Deployment](#post-deployment)
6. [Monitoring](#monitoring)
7. [Troubleshooting](#troubleshooting)

## Prerequisites

- Node.js 14+ installed (for local testing)
- Git installed
- MongoDB Atlas account (recommended) or local MongoDB
- Domain name (optional, for custom domain)
- SSL certificate (for production)

## Environment Configuration

### Production Environment Variables

Create a `.env.production` file:

```env
NODE_ENV=production
PORT=5000

# MongoDB (Use MongoDB Atlas for production)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/insurance_claims?retryWrites=true&w=majority

# JWT (Generate a strong secret)
JWT_SECRET=your_very_strong_secret_key_here_change_this
JWT_EXPIRE=7d

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100

# Business Rules
FAST_TRACK_THRESHOLD=25000

# CORS (Add your frontend domain)
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

### Generate Strong JWT Secret

```bash
# Using Node.js crypto
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Using OpenSSL
openssl rand -hex 64
```

## MongoDB Setup

### Using MongoDB Atlas (Recommended)

1. **Create Account:**
   - Go to https://www.mongodb.com/cloud/atlas
   - Sign up for free tier

2. **Create Cluster:**
   - Click "Build a Database"
   - Choose FREE tier
   - Select region closest to your server
   - Create cluster

3. **Configure Network Access:**
   - Go to "Network Access"
   - Click "Add IP Address"
   - Choose "Allow Access from Anywhere" (0.0.0.0/0) for production
   - Or add specific IPs

4. **Create Database User:**
   - Go to "Database Access"
   - Click "Add New Database User"
   - Choose authentication method
   - Set username and strong password
   - Grant "Read and write to any database" role

5. **Get Connection String:**
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy connection string
   - Replace `<password>` with your database user password
   - Replace `<dbname>` with `insurance_claims`

6. **Test Connection:**
   ```bash
   mongosh "mongodb+srv://cluster.xxxxx.mongodb.net/insurance_claims" --username yourusername
   ```

## Deployment Options

## Option 1: Heroku

### Step 1: Prepare Application

```bash
# Create Procfile
echo "web: node server.js" > Procfile

# Build frontend
cd client
npm run build
cd ..
```

### Step 2: Install Heroku CLI

```bash
# macOS
brew tap heroku/brew && brew install heroku

# Ubuntu
curl https://cli-assets.heroku.com/install.sh | sh

# Windows
# Download installer from https://devcenter.heroku.com/articles/heroku-cli
```

### Step 3: Login to Heroku

```bash
heroku login
```

### Step 4: Create Heroku App

```bash
# Create app
heroku create insurance-claims-agent

# Or with specific name
heroku create your-app-name
```

### Step 5: Set Environment Variables

```bash
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your_secret_key_here
heroku config:set MONGODB_URI=your_mongodb_atlas_uri
heroku config:set FAST_TRACK_THRESHOLD=25000
heroku config:set ALLOWED_ORIGINS=https://your-app-name.herokuapp.com
```

### Step 6: Deploy

```bash
# Initialize git (if not already)
git init
git add .
git commit -m "Initial deployment"

# Deploy to Heroku
git push heroku main

# Or if your branch is master
git push heroku master
```

### Step 7: Scale Dynos

```bash
heroku ps:scale web=1
```

### Step 8: Open App

```bash
heroku open
```

### Heroku Logs

```bash
# View logs
heroku logs --tail

# View specific number of lines
heroku logs -n 200
```

---

## Option 2: DigitalOcean

### Step 1: Create Droplet

1. Log in to DigitalOcean
2. Click "Create" → "Droplets"
3. Choose Ubuntu 20.04 LTS
4. Choose plan (Basic $6/month minimum)
5. Select datacenter region
6. Add SSH key
7. Create droplet

### Step 2: Connect to Server

```bash
ssh root@your_droplet_ip
```

### Step 3: Update Server

```bash
apt update
apt upgrade -y
```

### Step 4: Install Node.js

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs
node --version
npm --version
```

### Step 5: Install PM2

```bash
npm install -g pm2
```

### Step 6: Install Nginx

```bash
apt install -y nginx
```

### Step 7: Clone Repository

```bash
cd /var/www
git clone your-repository-url insurance-claims-agent
cd insurance-claims-agent
```

### Step 8: Install Dependencies

```bash
npm install
cd client
npm install
npm run build
cd ..
```

### Step 9: Configure Environment

```bash
nano .env
# Paste your production environment variables
# Save and exit (Ctrl+X, Y, Enter)
```

### Step 10: Start with PM2

```bash
pm2 start server.js --name insurance-claims-agent
pm2 save
pm2 startup
# Follow the command it outputs
```

### Step 11: Configure Nginx

```bash
nano /etc/nginx/sites-available/insurance-claims-agent
```

Paste this configuration:

```nginx
server {
    listen 80;
    server_name your_domain.com www.your_domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Step 12: Enable Site

```bash
ln -s /etc/nginx/sites-available/insurance-claims-agent /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

### Step 13: Install SSL with Certbot

```bash
apt install -y certbot python3-certbot-nginx
certbot --nginx -d your_domain.com -d www.your_domain.com
```

### Step 14: Configure Firewall

```bash
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw enable
```

---

## Option 3: AWS

### Using AWS Elastic Beanstalk

### Step 1: Install EB CLI

```bash
pip install awsebcli
```

### Step 2: Initialize

```bash
eb init
# Follow prompts to configure
```

### Step 3: Create Environment

```bash
eb create insurance-claims-production
```

### Step 4: Set Environment Variables

```bash
eb setenv NODE_ENV=production \
  JWT_SECRET=your_secret \
  MONGODB_URI=your_mongodb_uri \
  FAST_TRACK_THRESHOLD=25000
```

### Step 5: Deploy

```bash
eb deploy
```

### Step 6: Open Application

```bash
eb open
```

---

## Option 4: Docker

### Dockerfile

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --production

# Copy application files
COPY . .

# Build frontend
WORKDIR /app/client
RUN npm install
RUN npm run build

WORKDIR /app

# Expose port
EXPOSE 5000

# Start application
CMD ["node", "server.js"]
```

### Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongo:27017/insurance_claims
      - JWT_SECRET=${JWT_SECRET}
      - FAST_TRACK_THRESHOLD=25000
    depends_on:
      - mongo
    volumes:
      - ./uploads:/app/uploads
      - ./logs:/app/logs

  mongo:
    image: mongo:6
    ports:
      - "27017:27017"
    volumes:
      - mongo-data:/data/db

volumes:
  mongo-data:
```

### Build and Run

```bash
# Build image
docker-compose build

# Start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

---

## Post-Deployment

### Verify Deployment

1. **Check Health:**
   ```bash
   curl https://yourdomain.com/api/health
   ```

2. **Test Registration:**
   ```bash
   curl -X POST https://yourdomain.com/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"name":"Test","email":"test@test.com","password":"test123"}'
   ```

3. **Test Frontend:**
   - Open browser
   - Navigate to your domain
   - Register/login
   - Upload test document

### Database Backups

#### MongoDB Atlas
- Backups are automatic
- Configure in Atlas dashboard

#### Manual Backup
```bash
mongodump --uri="your_mongodb_uri" --out=/backup/$(date +%Y%m%d)
```

### Setup Monitoring

#### Using PM2
```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

#### Using Monitoring Services
- New Relic
- Datadog
- Sentry for error tracking

---

## Monitoring

### Application Monitoring

```bash
# PM2 monitoring
pm2 monit

# View application status
pm2 status

# View detailed info
pm2 show insurance-claims-agent
```

### Server Monitoring

```bash
# Check disk space
df -h

# Check memory
free -m

# Check CPU
top

# Check logs
tail -f /var/log/nginx/error.log
tail -f logs/combined.log
```

---

## Troubleshooting

### Common Issues

#### 1. Application Won't Start

```bash
# Check logs
pm2 logs insurance-claims-agent

# Check if port is in use
netstat -tulpn | grep :5000

# Restart application
pm2 restart insurance-claims-agent
```

#### 2. Database Connection Issues

```bash
# Test MongoDB connection
mongosh "your_mongodb_uri"

# Check if MongoDB is running (local)
systemctl status mongod
```

#### 3. File Upload Issues

```bash
# Check permissions
ls -la uploads/

# Fix permissions
chmod 755 uploads/
chown -R www-data:www-data uploads/
```

#### 4. CORS Issues

```bash
# Check ALLOWED_ORIGINS in .env
# Make sure it includes your frontend domain
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

#### 5. SSL Certificate Issues

```bash
# Renew certificate
certbot renew --dry-run

# Check certificate
certbot certificates
```

### Performance Optimization

#### 1. Enable Gzip Compression (Nginx)

```nginx
gzip on;
gzip_vary on;
gzip_min_length 10240;
gzip_proxied expired no-cache no-store private auth;
gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json;
```

#### 2. Enable Caching

```nginx
location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

#### 3. PM2 Cluster Mode

```bash
pm2 start server.js -i max --name insurance-claims-agent
```

---

## Security Checklist

- [ ] Use HTTPS/SSL in production
- [ ] Change default JWT_SECRET
- [ ] Use strong MongoDB credentials
- [ ] Enable firewall
- [ ] Keep dependencies updated
- [ ] Use environment variables for secrets
- [ ] Enable rate limiting
- [ ] Set up CORS properly
- [ ] Regular security audits
- [ ] Monitor logs for suspicious activity
- [ ] Implement backups
- [ ] Use helmet for security headers

---

## Maintenance

### Regular Tasks

1. **Update Dependencies:**
   ```bash
   npm update
   npm audit fix
   ```

2. **Check Logs:**
   ```bash
   pm2 logs
   ```

3. **Monitor Performance:**
   ```bash
   pm2 monit
   ```

4. **Database Backup:**
   ```bash
   # Schedule with cron
   0 2 * * * /path/to/backup-script.sh
   ```

5. **SSL Renewal:**
   ```bash
   # Certbot auto-renews, but check:
   certbot renew --dry-run
   ```

---

## Rollback Strategy

### If Deployment Fails

#### Heroku:
```bash
heroku rollback
```

#### PM2:
```bash
# Restore previous version
git checkout previous-tag
npm install
pm2 restart insurance-claims-agent
```

#### Docker:
```bash
# Use previous image
docker-compose down
docker-compose up -d previous-image-tag
```

---

**Deployment completed successfully! 🎉**

For support, contact: your-email@example.com
