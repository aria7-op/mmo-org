# Security Monitoring Guide

## How to Monitor Attacks in Real-Time

### 1. Backend Console Logs

All attacks are logged to the console with detailed information:

```
🚨 ATTACK DETECTED: NOSQL_INJECTION, XSS
   IP: 192.168.1.100
   Method: POST /bck/articles
   User: attacker (user)
   Time: 2025-01-15T10:30:00.000Z
   Details: Attack pattern detected: $ne
   ============================================================
```

### 2. Attack Log Files

All attacks are saved to JSONL files in `backend/logs/`:

- **`attack-log.jsonl`** - All attack attempts (one JSON object per line)
- **`security-log.jsonl`** - Security events and legitimate operations

### 3. API Endpoints for Monitoring (Admin Only)

#### View Recent Attack Logs
```bash
GET /bck/security/attack-logs?limit=100
```

Response:
```json
{
  "success": true,
  "data": {
    "logs": [
      {
        "timestamp": "2025-01-15T10:30:00.000Z",
        "attackType": ["NOSQL_INJECTION", "XSS"],
        "ip": "192.168.1.100",
        "method": "POST",
        "path": "/bck/articles",
        "user": {
          "username": "attacker",
          "role": "user"
        },
        "body": "{\"title\":{\"$ne\":null}}",
        "severity": "HIGH"
      }
    ],
    "count": 100
  }
}
```

#### View Attack Statistics
```bash
GET /bck/security/attack-stats
```

Response:
```json
{
  "success": true,
  "data": {
    "total": 150,
    "byType": {
      "NOSQL_INJECTION": 45,
      "XSS": 30,
      "UNAUTHORIZED_ACCESS": 25,
      "RATE_LIMIT_VIOLATION": 20,
      "PATH_TRAVERSAL": 15,
      "COMMAND_INJECTION": 10,
      "LARGE_PAYLOAD": 5
    },
    "byIP": {
      "192.168.1.100": 50,
      "10.0.0.5": 30
    },
    "topAttackers": [
      {"ip": "192.168.1.100", "count": 50},
      {"ip": "10.0.0.5", "count": 30}
    ],
    "topAttackTypes": [
      {"type": "NOSQL_INJECTION", "count": 45},
      {"type": "XSS", "count": 30}
    ],
    "recent": [...]
  }
}
```

#### View Blocked IPs
```bash
GET /bck/security/blocked-ips
```

#### View Suspicious IPs
```bash
GET /bck/security/suspicious-ips
```

### 4. Attack Types Detected

The system detects and logs the following attack types:

- **NOSQL_INJECTION** - MongoDB operator injection attempts
- **XSS** - Cross-site scripting attempts
- **PATH_TRAVERSAL** - Directory traversal attempts
- **COMMAND_INJECTION** - Command execution attempts
- **AUTH_BYPASS** - Authentication bypass attempts
- **UNAUTHORIZED_ACCESS** - Non-admin users trying to create content
- **RATE_LIMIT_VIOLATION** - Too many requests
- **LARGE_PAYLOAD** - Oversized request payloads
- **MASS_ASSIGNMENT** - Attempts to set admin roles
- **SUSPICIOUS_USER_AGENT** - Non-browser user agents
- **IP_BLOCKED** - Blocked IP attempting access
- **BLOCKED_IP_ACCESS** - Previously blocked IP

### 5. Real-Time Monitoring Commands

#### Watch Backend Logs
```bash
# On the server
pm2 logs museum --lines 100

# Or with Docker
docker-compose logs -f museum
```

#### View Attack Log File
```bash
tail -f /root/museum/backend/logs/attack-log.jsonl | jq .
```

#### Count Attacks by Type
```bash
cat /root/museum/backend/logs/attack-log.jsonl | jq -r '.attackType[]' | sort | uniq -c | sort -rn
```

#### View Recent Attacks
```bash
tail -n 50 /root/museum/backend/logs/attack-log.jsonl | jq .
```

### 6. What to Look For

#### High Severity Attacks (🚨)
- **UNAUTHORIZED_ACCESS** - Someone trying to create posts without admin role
- **AUTH_BYPASS** - Attempts to bypass authentication
- **IP_BLOCKED** - IPs that have been automatically blocked

#### Medium Severity Attacks (⚠️)
- **NOSQL_INJECTION** - Injection attempts
- **XSS** - Script injection attempts
- **RATE_LIMIT_VIOLATION** - Too many requests

### 7. Example Attack Log Entry

```json
{
  "timestamp": "2025-01-15T10:30:00.000Z",
  "attackType": ["NOSQL_INJECTION", "UNAUTHORIZED_ACCESS"],
  "ip": "192.168.1.100",
  "method": "POST",
  "path": "/bck/articles",
  "originalUrl": "/bck/articles",
  "userAgent": "Mozilla/5.0...",
  "origin": "https://evil.com",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "attacker",
    "role": "user"
  },
  "body": "{\"title\":{\"$ne\":null},\"content\":\"<script>alert('XSS')</script>\"}",
  "query": null,
  "headers": {
    "content-type": "application/json",
    "content-length": "150"
  },
  "details": {
    "message": "Non-admin user attempted write operation",
    "attemptedOperation": "POST /bck/articles"
  },
  "severity": "HIGH"
}
```

### 8. Protection Status

Your website is now protected against:

✅ **Unauthorized Post Creation** - Only admins can create posts
✅ **NoSQL Injection** - All injection attempts blocked
✅ **XSS Attacks** - Script injection blocked
✅ **Rate Limiting** - DDoS protection active
✅ **IP Blocking** - Malicious IPs automatically blocked
✅ **Path Traversal** - File system access blocked
✅ **Command Injection** - Command execution blocked
✅ **Large Payload Attacks** - Size limits enforced
✅ **Mass Assignment** - Role manipulation blocked
✅ **Authentication Bypass** - JWT validation enforced

### 9. Monitoring Dashboard

Access the security monitoring endpoints from your admin panel or via API calls to see:
- Real-time attack statistics
- Top attackers by IP
- Most common attack types
- Recent attack attempts
- Blocked IPs list

