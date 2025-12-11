#!/bin/bash

# Fixed endpoint testing script with proper multipart/form-data support
BASE_URL="http://localhost:5000"
API_BASE="${BASE_URL}/bck"

# Device headers for development
DEVICE_HEADERS=(
  -H "X-Device-Id: test-device-123"
  -H "X-Device-Model: Test Device"
  -H "X-Browser-Fingerprint: test-fingerprint-123"
  -H "X-Hardware-Serial: test-serial-123"
)

echo "=== Testing NGO Backend Endpoints ==="
echo ""

# 1. Health check
echo "1. Health Check:"
curl -s "${API_BASE}/health" "${DEVICE_HEADERS[@]}" | jq '.' 2>/dev/null || curl -s "${API_BASE}/health" "${DEVICE_HEADERS[@]}"
echo -e "\n"

# 2. Login
echo "2. Login:"
LOGIN_RESPONSE=$(curl -s -X POST "${API_BASE}/admin/auth/login" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{"username":"admin","password":"admin123"}')
echo "$LOGIN_RESPONSE" | jq '.' 2>/dev/null || echo "$LOGIN_RESPONSE"

TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.token' 2>/dev/null)
if [ "$TOKEN" == "null" ] || [ -z "$TOKEN" ]; then
  echo "Login failed! Exiting..."
  exit 1
fi
echo -e "\n✓ Login successful!\n"

# Auth header
AUTH_HEADER="Authorization: Bearer $TOKEN"

# 3. Test GET endpoints
echo "3. Testing GET endpoints:"
for endpoint in "about" "news" "events" "programs" "focus-areas" "provinces" "success-stories" "case-studies" "annual-reports" "policies" "rfqs" "volunteers" "gallery" "faqs" "team-members" "opportunities" "articles"; do
  echo "  - $endpoint:"
  curl -s "${API_BASE}/${endpoint}" "${DEVICE_HEADERS[@]}" | jq -r '.success // "false"' 2>/dev/null || echo "false"
done
echo ""

# 4. Create dummy data using multipart/form-data
echo "4. Creating dummy data:"

# Helper function to create multipart data
create_multipart() {
  local json_data="$1"
  echo -n "data=$json_data"
}

# Create Program
echo "  - Creating Program..."
PROGRAM_JSON='{"name":{"en":"Education Program","per":"برنامه آموزش","ps":"د زده کړو پروګرام"},"description":{"en":"Education for all children","per":"آموزش برای همه کودکان","ps":"زده کړه د ټولو ماشومانو لپاره"},"startDate":"2025-01-01","status":"active","beneficiaries":1000,"budget":50000}'
PROGRAM_RESPONSE=$(curl -s -X POST "${API_BASE}/programs" \
  -H "$AUTH_HEADER" \
  -F "data=$PROGRAM_JSON" \
  "${DEVICE_HEADERS[@]}")
PROGRAM_ID=$(echo "$PROGRAM_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
if [ -n "$PROGRAM_ID" ] && [ "$PROGRAM_ID" != "null" ]; then
  echo "    ✓ Program created: $PROGRAM_ID"
else
  echo "    ✗ Failed: $(echo "$PROGRAM_RESPONSE" | jq -r '.message // .error // "Unknown error"' 2>/dev/null || echo "$PROGRAM_RESPONSE")"
fi

# Create Focus Area
echo "  - Creating Focus Area..."
FOCUS_JSON='{"name":{"en":"Education","per":"آموزش","ps":"زده کړه"},"description":{"en":"Education focus area","per":"حوزه آموزش","ps":"د زده کړو ساحه"}}'
FOCUS_RESPONSE=$(curl -s -X POST "${API_BASE}/focus-areas" \
  -H "$AUTH_HEADER" \
  -F "data=$FOCUS_JSON" \
  "${DEVICE_HEADERS[@]}")
FOCUS_ID=$(echo "$FOCUS_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
if [ -n "$FOCUS_ID" ] && [ "$FOCUS_ID" != "null" ]; then
  echo "    ✓ Focus Area created: $FOCUS_ID"
else
  echo "    ✗ Failed: $(echo "$FOCUS_RESPONSE" | jq -r '.message // .error // "Unknown error"' 2>/dev/null || echo "$FOCUS_RESPONSE")"
fi

# Create Province
echo "  - Creating Province..."
PROVINCE_JSON='{"name":{"en":"Kabul","per":"کابل","ps":"کابل"},"code":"KBL","region":{"en":"Central","per":"مرکزی","ps":"مرکزي"},"status":"active","beneficiaries":500}'
PROVINCE_RESPONSE=$(curl -s -X POST "${API_BASE}/provinces" \
  -H "$AUTH_HEADER" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d "{\"data\":\"$(echo "$PROVINCE_JSON" | sed 's/"/\\"/g')\"}")
PROVINCE_ID=$(echo "$PROVINCE_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
if [ -n "$PROVINCE_ID" ] && [ "$PROVINCE_ID" != "null" ]; then
  echo "    ✓ Province created: $PROVINCE_ID"
else
  echo "    ✗ Failed: $(echo "$PROVINCE_RESPONSE" | jq -r '.message // .error // "Unknown error"' 2>/dev/null || echo "$PROVINCE_RESPONSE")"
fi

# Create News
echo "  - Creating News..."
NEWS_JSON='{"title":{"en":"Breaking News","per":"خبر مهم","ps":"مهم خبر"},"summary":{"en":"News summary","per":"خلاصه خبر","ps":"د خبر خلاصه"},"content":{"en":"Full news content here","per":"محتوا","ps":"منځپانګه"},"category":{"en":"General","per":"عمومی","ps":"عمومي"},"status":"Published"}'
NEWS_RESPONSE=$(curl -s -X POST "${API_BASE}/news" \
  -H "$AUTH_HEADER" \
  -F "data=$NEWS_JSON" \
  "${DEVICE_HEADERS[@]}")
NEWS_ID=$(echo "$NEWS_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
if [ -n "$NEWS_ID" ] && [ "$NEWS_ID" != "null" ]; then
  echo "    ✓ News created: $NEWS_ID"
else
  echo "    ✗ Failed: $(echo "$NEWS_RESPONSE" | jq -r '.message // .error // "Unknown error"' 2>/dev/null || echo "$NEWS_RESPONSE")"
fi

# Create Event
echo "  - Creating Event..."
EVENT_JSON='{"title":{"en":"Community Event","per":"رویداد جامعه","ps":"ټولنیز پیښه"},"description":{"en":"Event description","per":"توضیحات","ps":"تشریح"},"eventDate":"2025-01-15","location":{"en":"Kabul","per":"کابل","ps":"کابل"},"status":"upcoming"}'
EVENT_RESPONSE=$(curl -s -X POST "${API_BASE}/events" \
  -H "$AUTH_HEADER" \
  -F "data=$EVENT_JSON" \
  "${DEVICE_HEADERS[@]}")
EVENT_ID=$(echo "$EVENT_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
if [ -n "$EVENT_ID" ] && [ "$EVENT_ID" != "null" ]; then
  echo "    ✓ Event created: $EVENT_ID"
else
  echo "    ✗ Failed: $(echo "$EVENT_RESPONSE" | jq -r '.message // .error // "Unknown error"' 2>/dev/null || echo "$EVENT_RESPONSE")"
fi

# Create Success Story
echo "  - Creating Success Story..."
SUCCESS_JSON='{"title":{"en":"Success Story 1","per":"داستان موفقیت","ps":"بریالیتوب کیسه"},"story":{"en":"A success story","per":"داستان موفقیت","ps":"بریالیتوب کیسه"},"beneficiaryName":"John Doe","date":"2025-01-10"}'
SUCCESS_RESPONSE=$(curl -s -X POST "${API_BASE}/success-stories" \
  -H "$AUTH_HEADER" \
  -F "data=$SUCCESS_JSON" \
  "${DEVICE_HEADERS[@]}")
SUCCESS_ID=$(echo "$SUCCESS_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
if [ -n "$SUCCESS_ID" ] && [ "$SUCCESS_ID" != "null" ]; then
  echo "    ✓ Success Story created: $SUCCESS_ID"
else
  echo "    ✗ Failed: $(echo "$SUCCESS_RESPONSE" | jq -r '.message // .error // "Unknown error"' 2>/dev/null || echo "$SUCCESS_RESPONSE")"
fi

# Create Case Study
echo "  - Creating Case Study..."
CASE_JSON='{"title":{"en":"Case Study 1","per":"مطالعه موردی","ps":"د قضیې مطالعه"},"description":{"en":"Case description","per":"توضیحات","ps":"تشریح"},"challenge":{"en":"Challenge","per":"چالش","ps":"ننګونه"},"solution":{"en":"Solution","per":"راه حل","ps":"حل"},"results":{"en":"Results","per":"نتایج","ps":"پایلې"}}'
CASE_RESPONSE=$(curl -s -X POST "${API_BASE}/case-studies" \
  -H "$AUTH_HEADER" \
  -F "data=$CASE_JSON" \
  "${DEVICE_HEADERS[@]}")
CASE_ID=$(echo "$CASE_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
if [ -n "$CASE_ID" ] && [ "$CASE_ID" != "null" ]; then
  echo "    ✓ Case Study created: $CASE_ID"
else
  echo "    ✗ Failed: $(echo "$CASE_RESPONSE" | jq -r '.message // .error // "Unknown error"' 2>/dev/null || echo "$CASE_RESPONSE")"
fi

# Create Annual Report
echo "  - Creating Annual Report..."
REPORT_JSON='{"year":2024,"title":{"en":"Annual Report 2024","per":"گزارش سالانه 2024","ps":"کلنی راپور 2024"},"description":{"en":"Annual report description","per":"توضیحات گزارش","ps":"د راپور تشریح"}}'
REPORT_RESPONSE=$(curl -s -X POST "${API_BASE}/annual-reports" \
  -H "$AUTH_HEADER" \
  -F "data=$REPORT_JSON" \
  "${DEVICE_HEADERS[@]}")
REPORT_ID=$(echo "$REPORT_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
if [ -n "$REPORT_ID" ] && [ "$REPORT_ID" != "null" ]; then
  echo "    ✓ Annual Report created: $REPORT_ID"
else
  echo "    ✗ Failed: $(echo "$REPORT_RESPONSE" | jq -r '.message // .error // "Unknown error"' 2>/dev/null || echo "$REPORT_RESPONSE")"
fi

# Create Policy
echo "  - Creating Policy..."
POLICY_JSON='{"title":{"en":"HR Policy","per":"سیاست منابع انسانی","ps":"د انساني سرچینو پالیسي"},"content":{"en":"Policy content","per":"محتوا","ps":"منځپانګه"},"category":{"en":"HR"},"effectiveDate":"2025-01-01","status":"active"}'
POLICY_RESPONSE=$(curl -s -X POST "${API_BASE}/policies" \
  -H "$AUTH_HEADER" \
  -F "data=$POLICY_JSON" \
  "${DEVICE_HEADERS[@]}")
POLICY_ID=$(echo "$POLICY_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
if [ -n "$POLICY_ID" ] && [ "$POLICY_ID" != "null" ]; then
  echo "    ✓ Policy created: $POLICY_ID"
else
  echo "    ✗ Failed: $(echo "$POLICY_RESPONSE" | jq -r '.message // .error // "Unknown error"' 2>/dev/null || echo "$POLICY_RESPONSE")"
fi

# Create RFQ
echo "  - Creating RFQ..."
RFQ_JSON='{"title":{"en":"RFQ for Supplies","per":"درخواست قیمت","ps":"د قیمت غوښتنه"},"description":{"en":"RFQ description","per":"توضیحات","ps":"تشریح"},"type":"RFQ","deadline":"2025-02-01","status":"published"}'
RFQ_RESPONSE=$(curl -s -X POST "${API_BASE}/rfqs" \
  -H "$AUTH_HEADER" \
  -F "data=$RFQ_JSON" \
  "${DEVICE_HEADERS[@]}")
RFQ_ID=$(echo "$RFQ_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
if [ -n "$RFQ_ID" ] && [ "$RFQ_ID" != "null" ]; then
  echo "    ✓ RFQ created: $RFQ_ID"
else
  echo "    ✗ Failed: $(echo "$RFQ_RESPONSE" | jq -r '.message // .error // "Unknown error"' 2>/dev/null || echo "$RFQ_RESPONSE")"
fi

# Create Volunteer (public - no auth needed)
echo "  - Creating Volunteer..."
VOLUNTEER_RESPONSE=$(curl -s -X POST "${API_BASE}/volunteers" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{
    "name": "Jane Doe",
    "email": "jane@example.com",
    "phone": "+93 70 123 4567",
    "skills": ["teaching", "management"],
    "availability": "Full time",
    "status": "pending"
  }')
VOLUNTEER_ID=$(echo "$VOLUNTEER_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
if [ -n "$VOLUNTEER_ID" ] && [ "$VOLUNTEER_ID" != "null" ]; then
  echo "    ✓ Volunteer created: $VOLUNTEER_ID"
else
  echo "    ✗ Failed: $(echo "$VOLUNTEER_RESPONSE" | jq -r '.message // .error // "Unknown error"' 2>/dev/null || echo "$VOLUNTEER_RESPONSE")"
fi

# Create Complaint (public - no auth needed)
echo "  - Creating Complaint..."
COMPLAINT_RESPONSE=$(curl -s -X POST "${API_BASE}/complaints" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{
    "type": "complaint",
    "category": "service",
    "subject": "Service Issue",
    "description": "Description of complaint",
    "complainantName": "Test User",
    "email": "test@example.com",
    "phone": "+93 70 123 4567",
    "status": "new"
  }')
COMPLAINT_ID=$(echo "$COMPLAINT_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
if [ -n "$COMPLAINT_ID" ] && [ "$COMPLAINT_ID" != "null" ]; then
  echo "    ✓ Complaint created: $COMPLAINT_ID"
else
  echo "    ✗ Failed: $(echo "$COMPLAINT_RESPONSE" | jq -r '.message // .error // "Unknown error"' 2>/dev/null || echo "$COMPLAINT_RESPONSE")"
fi

# Create FAQ
echo "  - Creating FAQ..."
FAQ_JSON='{"question":{"en":"What is MMO?","per":"MMO چیست؟","ps":"MMO څه دی؟"},"answer":{"en":"MMO is an NGO","per":"MMO یک سازمان غیردولتی است","ps":"MMO یو غیر دولتي سازمان دی"},"category":"general","status":"Published"}'
FAQ_RESPONSE=$(curl -s -X POST "${API_BASE}/faqs" \
  -H "$AUTH_HEADER" \
  -F "data=$FAQ_JSON" \
  "${DEVICE_HEADERS[@]}")
FAQ_ID=$(echo "$FAQ_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
if [ -n "$FAQ_ID" ] && [ "$FAQ_ID" != "null" ]; then
  echo "    ✓ FAQ created: $FAQ_ID"
else
  echo "    ✗ Failed: $(echo "$FAQ_RESPONSE" | jq -r '.message // .error // "Unknown error"' 2>/dev/null || echo "$FAQ_RESPONSE")"
fi

# Create Team Member
echo "  - Creating Team Member..."
TEAM_JSON='{"name":{"en":"John Smith","per":"جان اسمیت","ps":"جان اسمیت"},"position":{"en":"Executive Director","per":"مدیر اجرایی","ps":"اجرایوي مدیر"},"role":"Executive","status":"Published"}'
TEAM_RESPONSE=$(curl -s -X POST "${API_BASE}/team-members" \
  -H "$AUTH_HEADER" \
  -F "data=$TEAM_JSON" \
  "${DEVICE_HEADERS[@]}")
TEAM_ID=$(echo "$TEAM_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
if [ -n "$TEAM_ID" ] && [ "$TEAM_ID" != "null" ]; then
  echo "    ✓ Team Member created: $TEAM_ID"
else
  echo "    ✗ Failed: $(echo "$TEAM_RESPONSE" | jq -r '.message // .error // "Unknown error"' 2>/dev/null || echo "$TEAM_RESPONSE")"
fi

# Create Opportunity
echo "  - Creating Opportunity..."
OPP_JSON='{"title":{"en":"Program Manager Position","per":"موقعیت مدیر برنامه","ps":"د پروګرام مدیر مقام"},"type":"job","description":{"en":"Job description","per":"توضیحات شغل","ps":"د دندې تشریح"},"status":"Active"}'
OPP_RESPONSE=$(curl -s -X POST "${API_BASE}/opportunities" \
  -H "$AUTH_HEADER" \
  -F "data=$OPP_JSON" \
  "${DEVICE_HEADERS[@]}")
OPP_ID=$(echo "$OPP_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
if [ -n "$OPP_ID" ] && [ "$OPP_ID" != "null" ]; then
  echo "    ✓ Opportunity created: $OPP_ID"
else
  echo "    ✗ Failed: $(echo "$OPP_RESPONSE" | jq -r '.message // .error // "Unknown error"' 2>/dev/null || echo "$OPP_RESPONSE")"
fi

# Create Article/Report
echo "  - Creating Article/Report..."
ARTICLE_JSON='{"title":{"en":"Progress Report 2024","per":"گزارش پیشرفت","ps":"پرمختګ راپور"},"content":{"en":"Report content","per":"محتوا","ps":"منځپانګه"},"reportType":{"en":"Progress Report"},"status":"published"}'
ARTICLE_RESPONSE=$(curl -s -X POST "${API_BASE}/articles" \
  -H "$AUTH_HEADER" \
  -F "data=$ARTICLE_JSON" \
  "${DEVICE_HEADERS[@]}")
ARTICLE_ID=$(echo "$ARTICLE_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
if [ -n "$ARTICLE_ID" ] && [ "$ARTICLE_ID" != "null" ]; then
  echo "    ✓ Article created: $ARTICLE_ID"
else
  echo "    ✗ Failed: $(echo "$ARTICLE_RESPONSE" | jq -r '.message // .error // "Unknown error"' 2>/dev/null || echo "$ARTICLE_RESPONSE")"
fi

# Create Contact
echo "  - Creating Contact..."
CONTACT_RESPONSE=$(curl -s -X POST "${API_BASE}/contact" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "subject": "Test Subject",
    "message": "Test message content",
    "type": "contact"
  }')
CONTACT_ID=$(echo "$CONTACT_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
if [ -n "$CONTACT_ID" ] && [ "$CONTACT_ID" != "null" ]; then
  echo "    ✓ Contact created: $CONTACT_ID"
else
  echo "    ✗ Failed: $(echo "$CONTACT_RESPONSE" | jq -r '.message // .error // "Unknown error"' 2>/dev/null || echo "$CONTACT_RESPONSE")"
fi

echo ""
echo "=== Testing UPDATE endpoints ==="

# Update Program if created
if [ -n "$PROGRAM_ID" ] && [ "$PROGRAM_ID" != "null" ]; then
  echo "  - Updating Program $PROGRAM_ID..."
  UPDATE_JSON='{"name":{"en":"Updated Education Program"},"status":"active"}'
  UPDATE_RESPONSE=$(curl -s -X PUT "${API_BASE}/programs/${PROGRAM_ID}" \
    -H "$AUTH_HEADER" \
    -F "data=$UPDATE_JSON" \
    "${DEVICE_HEADERS[@]}")
  if echo "$UPDATE_RESPONSE" | jq -e '.success' >/dev/null 2>&1; then
    echo "    ✓ Program updated"
  else
    echo "    ✗ Update failed"
  fi
fi

echo ""
echo "=== All Tests Completed! ==="


