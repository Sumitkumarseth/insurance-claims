# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "count": 10  // For list endpoints
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message here"
}
```

## Endpoints

### Health Check

#### GET /health
Check if the API is running

**Request:**
```bash
curl http://localhost:5000/api/health
```

**Response:**
```json
{
  "success": true,
  "message": "Insurance Claims Agent API is running",
  "timestamp": "2024-02-08T12:00:00.000Z",
  "environment": "development"
}
```

---

### Authentication

#### POST /auth/register
Register a new user

**Request:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

#### POST /auth/login
Login user

**Request:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

#### GET /auth/me
Get current logged in user

**Request:**
```bash
curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "createdAt": "2024-02-08T12:00:00.000Z"
  }
}
```

#### GET /auth/logout
Logout user

**Request:**
```bash
curl http://localhost:5000/api/auth/logout \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:**
```json
{
  "success": true,
  "data": {},
  "message": "Logged out successfully"
}
```

---

### Claims

#### POST /claims/process
Process FNOL document and create claim

**Request:**
```bash
curl -X POST http://localhost:5000/api/claims/process \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "document=@sample_fnol.pdf"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "claim": {
      "_id": "507f1f77bcf86cd799439012",
      "user": "507f1f77bcf86cd799439011",
      "policyNumber": "POL-2024-12345",
      "policyholderName": "Rajesh Kumar",
      "effectiveDates": "01/01/2024 - 12/31/2024",
      "incidentDate": "2024-02-08T00:00:00.000Z",
      "incidentTime": "2:30 PM",
      "incidentLocation": "MG Road, Near Phoenix Mall, Bangalore",
      "incidentDescription": "Rear-end collision at traffic light",
      "estimatedDamage": 18500,
      "claimType": "auto",
      "status": "fast-track",
      "recommendedRoute": "fast-track",
      "routingReason": "Estimated damage (₹18500) is below fast-track threshold (₹25000)",
      "missingFields": [],
      "inconsistentData": [],
      "createdAt": "2024-02-08T12:00:00.000Z"
    },
    "extractedFields": {
      "policyNumber": "POL-2024-12345",
      "policyholderName": "Rajesh Kumar",
      "effectiveDates": "01/01/2024 - 12/31/2024",
      "incidentDate": "2024-02-08T00:00:00.000Z",
      "incidentTime": "2:30 PM",
      "incidentLocation": "MG Road, Near Phoenix Mall, Bangalore",
      "incidentDescription": "Rear-end collision at traffic light",
      "estimatedDamage": 18500,
      "claimType": "auto"
    },
    "validation": {
      "missingFields": [],
      "inconsistentData": [],
      "isValid": true
    },
    "routing": {
      "route": "fast-track",
      "reason": "Estimated damage (₹18500) is below fast-track threshold (₹25000)"
    }
  }
}
```

#### GET /claims
Get all claims

**Query Parameters:**
- None (returns all claims for current user, or all claims if admin)

**Request:**
```bash
curl http://localhost:5000/api/claims \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "policyNumber": "POL-2024-12345",
      "policyholderName": "Rajesh Kumar",
      "estimatedDamage": 18500,
      "status": "fast-track",
      "recommendedRoute": "fast-track",
      "createdAt": "2024-02-08T12:00:00.000Z",
      "user": {
        "_id": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "email": "john@example.com"
      }
    }
    // ... more claims
  ]
}
```

#### GET /claims/:id
Get single claim by ID

**Request:**
```bash
curl http://localhost:5000/api/claims/507f1f77bcf86cd799439012 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "policyNumber": "POL-2024-12345",
    "policyholderName": "Rajesh Kumar",
    "effectiveDates": "01/01/2024 - 12/31/2024",
    "incidentDate": "2024-02-08T00:00:00.000Z",
    "incidentTime": "2:30 PM",
    "incidentLocation": "MG Road, Near Phoenix Mall, Bangalore",
    "incidentDescription": "Rear-end collision at traffic light",
    "estimatedDamage": 18500,
    "claimType": "auto",
    "status": "fast-track",
    "recommendedRoute": "fast-track",
    "routingReason": "Estimated damage (₹18500) is below fast-track threshold",
    "missingFields": [],
    "inconsistentData": [],
    "attachments": [
      {
        "filename": "sample_fnol.pdf",
        "path": "./uploads/document-1234567890.pdf",
        "uploadDate": "2024-02-08T12:00:00.000Z"
      }
    ],
    "notes": [],
    "createdAt": "2024-02-08T12:00:00.000Z",
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
}
```

#### PUT /claims/:id
Update claim

**Request:**
```bash
curl -X PUT http://localhost:5000/api/claims/507f1f77bcf86cd799439012 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "approved",
    "estimatedDamage": 20000
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "status": "approved",
    "estimatedDamage": 20000,
    // ... rest of updated claim data
  }
}
```

#### DELETE /claims/:id
Delete claim

**Request:**
```bash
curl -X DELETE http://localhost:5000/api/claims/507f1f77bcf86cd799439012 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:**
```json
{
  "success": true,
  "data": {}
}
```

#### POST /claims/:id/notes
Add note to claim

**Request:**
```bash
curl -X POST http://localhost:5000/api/claims/507f1f77bcf86cd799439012/notes \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Contacted customer for additional documentation"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "notes": [
      {
        "author": "507f1f77bcf86cd799439011",
        "content": "Contacted customer for additional documentation",
        "createdAt": "2024-02-08T12:30:00.000Z"
      }
    ],
    // ... rest of claim data
  }
}
```

#### GET /claims/stats
Get claims statistics (Admin only)

**Request:**
```bash
curl http://localhost:5000/api/claims/stats \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "statusStats": [
      {
        "_id": "fast-track",
        "count": 45,
        "totalDamage": 890000
      },
      {
        "_id": "manual-review",
        "count": 30,
        "totalDamage": 1250000
      },
      {
        "_id": "investigation",
        "count": 5,
        "totalDamage": 350000
      }
    ],
    "routingStats": [
      {
        "_id": "fast-track",
        "count": 45
      },
      {
        "_id": "manual-review",
        "count": 30
      },
      {
        "_id": "specialist-queue",
        "count": 3
      },
      {
        "_id": "investigation",
        "count": 2
      }
    ]
  }
}
```

---

## Error Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 429 | Too Many Requests |
| 500 | Internal Server Error |

## Rate Limiting

- Window: 15 minutes
- Max Requests: 100 per window
- Applies to all /api/* endpoints

When rate limit is exceeded:
```json
{
  "success": false,
  "error": "Too many requests from this IP, please try again later."
}
```

## File Upload Specifications

### Supported Formats
- PDF (.pdf)
- Text (.txt)

### Max File Size
- 10 MB (10,485,760 bytes)

### Field Name
- `document`

### Upload Errors
```json
{
  "success": false,
  "error": "Only PDF and TXT files are allowed!"
}
```

## Routing Rules

### Fast-Track
- Estimated damage < ₹25,000
- All required fields present
- No fraud indicators

### Manual Review
- Missing required fields
- Estimated damage ≥ ₹25,000
- No fraud indicators

### Investigation
- Fraud keywords detected in description
- Inconsistent data

### Specialist Queue
- Claim type is liability
- Description contains "injury"

## Testing Examples

### Using cURL

1. **Register:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","password":"test123"}'
```

2. **Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}'
```

3. **Upload FNOL:**
```bash
curl -X POST http://localhost:5000/api/claims/process \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "document=@sample_fnol.txt"
```

### Using Postman

1. Import the endpoints
2. Set environment variable `baseUrl` = `http://localhost:5000/api`
3. Set environment variable `token` = `<your-jwt-token>`
4. Use `{{baseUrl}}` and `{{token}}` in requests

### Using JavaScript (Axios)

```javascript
import axios from 'axios';

// Set default headers
axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

// Upload claim
const formData = new FormData();
formData.append('document', file);

const response = await axios.post(
  'http://localhost:5000/api/claims/process',
  formData
);
```
