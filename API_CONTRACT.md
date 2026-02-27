# 📡 API CONTRACT - PLANTATION SYSTEM

## Base URL
\`\`\`
Development: http://localhost:4000/api/v1
Production: https://your-domain.com/api/v1
\`\`\`

---

## 🔐 Authentication

All endpoints (except login) require JWT token in header:
\`\`\`
Authorization: Bearer <token>
\`\`\`

### POST /auth/login
Login to the system

**Request Body:**
\`\`\`json
{
  "email": "andi@ptmks.com",
  "password": "yourpassword"
}
\`\`\`

**Response 200:**
\`\`\`json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id_user": "u1",
      "nama": "Andi Saputra",
      "email": "andi@ptmks.com",
      "perusahaan": "PT Maju Kelapa Sawit",
      "regional": "Sumatera Utara",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
\`\`\`

**Response 401:**
\`\`\`json
{
  "success": false,
  "error": "Email atau password salah"
}
\`\`\`

---

## 🌴 Panen (Harvest) Endpoints

### POST /panen
Create new harvest record

**Headers:**
\`\`\`
Authorization: Bearer <token>
Content-Type: application/json
\`\`\`

**Request Body:**
\`\`\`json
{
  "client_id": "panen_abc123",
  "tanggal": "2026-02-19",
  "blok": "A-12",
  "jumlah_jjg": 1250,
  "lokasi": "Perkebunan Utara Blok A"
}
\`\`\`

**Field Descriptions:**
- `client_id` (string, required, unique) - Client-generated UUID for idempotency
- `tanggal` (string, required) - ISO date format (YYYY-MM-DD)
- `blok` (string, required) - Plantation block identifier
- `jumlah_jjg` (number, required) - Number of fresh fruit bunches
- `lokasi` (string, required) - Location description

**Response 201 (Created):**
\`\`\`json
{
  "success": true,
  "message": "Data panen berhasil disimpan",
  "data": {
    "id_panen": "550e8400-e29b-41d4-a716-446655440000",
    "client_id": "panen_abc123",
    "tanggal": "2026-02-19T00:00:00.000Z",
    "blok": "A-12",
    "jumlah_jjg": 1250,
    "lokasi": "Perkebunan Utara Blok A",
    "nama_pt": "PT Maju Kelapa Sawit",
    "regional": "Sumatera Utara",
    "email_user": "andi@ptmks.com",
    "userId": "u1",
    "createdAt": "2026-02-19T08:30:00.000Z"
  }
}
\`\`\`

**Response 200 (Already Exists - Idempotent):**
\`\`\`json
{
  "success": true,
  "message": "Data sudah tersinkronisasi",
  "data": { /* same as above */ }
}
\`\`\`

**Response 401 (Unauthorized):**
\`\`\`json
{
  "success": false,
  "error": "Unauthorized"
}
\`\`\`

**Response 400 (Validation Error):**
\`\`\`json
{
  "success": false,
  "error": "Validation failed",
  "details": {
    "client_id": "Required field",
    "jumlah_jjg": "Must be a positive number"
  }
}
\`\`\`

### GET /panen
Get all harvest records

**Headers:**
\`\`\`
Authorization: Bearer <token>
\`\`\`

**Query Parameters:**
- `userId` (optional) - Filter by user ID
- `regional` (optional) - Filter by regional
- `startDate` (optional) - Filter by start date (YYYY-MM-DD)
- `endDate` (optional) - Filter by end date (YYYY-MM-DD)

**Response 200:**
\`\`\`json
{
  "success": true,
  "data": [
    {
      "id_panen": "550e8400-e29b-41d4-a716-446655440000",
      "client_id": "panen_abc123",
      "tanggal": "2026-02-19T00:00:00.000Z",
      "blok": "A-12",
      "jumlah_jjg": 1250,
      "lokasi": "Perkebunan Utara Blok A",
      "nama_pt": "PT Maju Kelapa Sawit",
      "regional": "Sumatera Utara",
      "email_user": "andi@ptmks.com",
      "userId": "u1",
      "createdAt": "2026-02-19T08:30:00.000Z"
    }
  ]
}
\`\`\`

---

## 📦 TBS (Fresh Fruit Bunches) Endpoints

### POST /tbs
Create new TBS receipt record

**Headers:**
\`\`\`
Authorization: Bearer <token>
Content-Type: application/json
\`\`\`

**Request Body:**
\`\`\`json
{
  "client_id": "tbs_xyz789",
  "netto1": 15000,
  "potongan": 500,
  "netto2": 14500,
  "harga": 2500,
  "total": 36250000,
  "lokasi": "Pabrik Pengolahan Utama"
}
\`\`\`

**Field Descriptions:**
- `client_id` (string, required, unique) - Client-generated UUID
- `netto1` (number, required) - Initial net weight (kg)
- `potongan` (number, required) - Deduction weight (kg)
- `netto2` (number, required) - Final net weight (kg)
- `harga` (number, required) - Price per kg (Rp)
- `total` (number, required) - Total amount (Rp)
- `lokasi` (string, required) - Processing plant location

**Response 201:**
\`\`\`json
{
  "success": true,
  "message": "Data TBS berhasil disimpan",
  "data": {
    "id_tbs": "660e8400-e29b-41d4-a716-446655440001",
    "client_id": "tbs_xyz789",
    "netto1": 15000,
    "potongan": 500,
    "netto2": 14500,
    "harga": 2500,
    "total": 36250000,
    "lokasi": "Pabrik Pengolahan Utama",
    "nama_pt": "PT Maju Kelapa Sawit",
    "regional": "Sumatera Utara",
    "email_user": "andi@ptmks.com",
    "userId": "u1",
    "createdAt": "2026-02-19T14:00:00.000Z"
  }
}
\`\`\`

### GET /tbs
Get all TBS records

**Headers:**
\`\`\`
Authorization: Bearer <token>
\`\`\`

**Response 200:**
\`\`\`json
{
  "success": true,
  "data": [ /* array of TBS records */ ]
}
\`\`\`

---

## 💬 Chat/Messaging Endpoints

### POST /chat
Send a message

**Headers:**
\`\`\`
Authorization: Bearer <token>
Content-Type: application/json
\`\`\`

**Request Body:**
\`\`\`json
{
  "client_id": "chat_msg456",
  "pesan": "Panen hari ini berjalan lancar. Kualitas TBS sangat baik.",
  "foto": null,
  "lokasi": "Perkebunan Utara Blok A"
}
\`\`\`

**Field Descriptions:**
- `client_id` (string, required, unique) - Client-generated UUID
- `pesan` (string, required) - Message content
- `foto` (string, optional) - Photo URL or base64 encoded image
- `lokasi` (string, required) - Message location

**Response 201:**
\`\`\`json
{
  "success": true,
  "message": "Chat berhasil dikirim",
  "data": {
    "id_chat": "770e8400-e29b-41d4-a716-446655440002",
    "client_id": "chat_msg456",
    "pesan": "Panen hari ini berjalan lancar. Kualitas TBS sangat baik.",
    "foto": null,
    "lokasi": "Perkebunan Utara Blok A",
    "email_user": "andi@ptmks.com",
    "userId": "u1",
    "createdAt": "2026-02-19T16:30:00.000Z"
  }
}
\`\`\`

### GET /chat
Get all chat messages

**Headers:**
\`\`\`
Authorization: Bearer <token>
\`\`\`

**Response 200:**
\`\`\`json
{
  "success": true,
  "data": [ /* array of chat messages */ ]
}
\`\`\`

---

## 🔄 Idempotency

### How It Works
All POST endpoints use `client_id` for idempotency:

1. Client generates unique `client_id` (e.g., using UUID)
2. Client sends request with `client_id`
3. Server checks if `client_id` already exists
4. If exists: Returns existing record (200 OK)
5. If not: Creates new record (201 Created)

### Benefits
- ✅ Prevents duplicate data
- ✅ Safe to retry failed requests
- ✅ Works perfectly with offline sync
- ✅ No network errors cause duplicates

### Example Flow
\`\`\`
Client (Offline)
  → Generates: client_id = "panen_abc123"
  → Stores in queue

Client (Online)
  → Sends request with client_id
  → Network fails (timeout)
  → Retries same request
  → Server: "Already synced" (no duplicate!)
\`\`\`

---

## 🚨 Error Handling

### Standard Error Response
\`\`\`json
{
  "success": false,
  "error": "Error message here"
}
\`\`\`

### HTTP Status Codes
- `200` - Success (GET, Idempotent POST)
- `201` - Created (POST)
- `400` - Bad Request (Validation Error)
- `401` - Unauthorized (No/Invalid Token)
- `403` - Forbidden (Insufficient Permissions)
- `404` - Not Found
- `409` - Conflict (Duplicate Entry)
- `500` - Internal Server Error

### Common Errors

**Invalid Token:**
\`\`\`json
{
  "success": false,
  "error": "Token tidak valid atau sudah kadaluarsa"
}
\`\`\`

**Missing Required Field:**
\`\`\`json
{
  "success": false,
  "error": "Validation failed",
  "details": {
    "client_id": "Field is required"
  }
}
\`\`\`

**Server Error:**
\`\`\`json
{
  "success": false,
  "error": "Internal server error"
}
\`\`\`

---

## 📊 Rate Limiting

### Limits (Production)
- 100 requests per minute per IP
- 1000 requests per hour per user

### Headers
\`\`\`
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1645456789
\`\`\`

### Response 429 (Too Many Requests)
\`\`\`json
{
  "success": false,
  "error": "Rate limit exceeded. Try again in 60 seconds."
}
\`\`\`

---

## 🔍 Testing with cURL

### Login
\`\`\`bash
curl -X POST http://localhost:4000/api/v1/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{
    "email": "andi@ptmks.com",
    "password": "yourpassword"
  }'
\`\`\`

### Create Panen
\`\`\`bash
curl -X POST http://localhost:4000/api/v1/panen \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \\
  -d '{
    "client_id": "panen_test_001",
    "tanggal": "2026-02-19",
    "blok": "A-12",
    "jumlah_jjg": 1250,
    "lokasi": "Perkebunan Utara Blok A"
  }'
\`\`\`

### Get All Panen
\`\`\`bash
curl -X GET http://localhost:4000/api/v1/panen \\
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
\`\`\`

---

## 🧪 Postman Collection

Import this JSON into Postman:

\`\`\`json
{
  "info": {
    "name": "Plantation System API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "url": "{{baseUrl}}/auth/login",
            "body": {
              "mode": "raw",
              "raw": "{\\n  \\"email\\": \\"andi@ptmks.com\\",\\n  \\"password\\": \\"yourpassword\\"\\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            }
          }
        }
      ]
    }
  ],
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:4000/api/v1"
    },
    {
      "key": "token",
      "value": ""
    }
  ]
}
\`\`\`

---

## 🌐 CORS Configuration

### Allowed Origins (Production)
\`\`\`
https://your-frontend-domain.com
https://www.your-frontend-domain.com
\`\`\`

### Allowed Methods
\`\`\`
GET, POST, PUT, DELETE, OPTIONS
\`\`\`

### Allowed Headers
\`\`\`
Content-Type, Authorization
\`\`\`

---

## 📝 Best Practices

1. **Always use client_id** for idempotency
2. **Store tokens securely** (localStorage for web, SecureStore for mobile)
3. **Handle token expiration** (implement refresh logic)
4. **Validate data client-side** before sending
5. **Implement retry logic** for failed requests
6. **Use HTTPS** in production
7. **Log all API calls** for debugging
8. **Implement timeout** (30 seconds recommended)
9. **Handle offline gracefully** (queue + sync)
10. **Monitor rate limits** to avoid 429 errors

---

## 🔐 Security Checklist

- ✅ Use HTTPS only
- ✅ Validate JWT tokens
- ✅ Sanitize user inputs
- ✅ Implement rate limiting
- ✅ Use prepared statements (Prisma does this)
- ✅ Enable CORS properly
- ✅ Log security events
- ✅ Implement CSRF protection
- ✅ Use strong JWT secrets
- ✅ Hash passwords with bcrypt

---

## 📞 Support

For API issues or questions:
- Check server logs
- Verify JWT token validity
- Confirm request format matches contract
- Test with cURL first
- Check database connection

---

**API Version:** 1.0.0  
**Last Updated:** 2026-02-19  
**Maintained by:** Your Team
