#!/bin/bash

# Test script that creates a dummy image file for testing
BASE_URL="http://localhost:5000"
API_BASE="${BASE_URL}/bck"

# Create a dummy 1x1 PNG image file
DUMMY_IMAGE="/tmp/test-image.png"
if [ ! -f "$DUMMY_IMAGE" ]; then
  # Create a minimal PNG file (1x1 transparent pixel)
  echo -ne '\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\nIDATx\x9cc\x00\x01\x00\x00\x05\x00\x01\r\n-\xdb\x00\x00\x00\x00IEND\xaeB`\x82' > "$DUMMY_IMAGE"
fi

# Device headers
DEVICE_HEADERS=(
  -H "X-Device-Id: test-device-123"
  -H "X-Device-Model: Test Device"
  -H "X-Browser-Fingerprint: test-fingerprint-123"
  -H "X-Hardware-Serial: test-serial-123"
)

echo "=== Testing NGO Backend Endpoints ==="
echo ""

# Login
echo "1. Logging in..."
LOGIN_RESPONSE=$(curl -s -X POST "${API_BASE}/admin/auth/login" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{"username":"admin","password":"admin123"}')

TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.token' 2>/dev/null)
if [ "$TOKEN" == "null" ] || [ -z "$TOKEN" ]; then
  echo "Login failed!"
  exit 1
fi
echo "✓ Login successful!"
echo ""

AUTH_HEADER="Authorization: Bearer $TOKEN"

# Test creating a Program with a dummy image
echo "2. Creating Program with dummy image..."
PROGRAM_JSON='{"name":{"en":"Education Program","per":"برنامه آموزش","ps":"د زده کړو پروګرام"},"description":{"en":"Education for all","per":"آموزش برای همه","ps":"زده کړه د ټولو لپاره"},"startDate":"2025-01-01","status":"active"}'
PROGRAM_RESPONSE=$(curl -s -X POST "${API_BASE}/programs" \
  -H "$AUTH_HEADER" \
  -F "data=$PROGRAM_JSON" \
  -F "image=@$DUMMY_IMAGE" \
  "${DEVICE_HEADERS[@]}")

echo "$PROGRAM_RESPONSE" | jq '.' 2>/dev/null || echo "$PROGRAM_RESPONSE"
PROGRAM_ID=$(echo "$PROGRAM_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
if [ -n "$PROGRAM_ID" ] && [ "$PROGRAM_ID" != "null" ]; then
  echo "✓ Program created: $PROGRAM_ID"
else
  echo "✗ Failed to create program"
fi
echo ""

# Test creating without image (if possible)
echo "3. Testing other endpoints..."

# Create Focus Area
echo "  - Creating Focus Area..."
FOCUS_JSON='{"name":{"en":"Education","per":"آموزش","ps":"زده کړه"},"description":{"en":"Education focus","per":"حوزه آموزش","ps":"د زده کړو ساحه"}}'
FOCUS_RESPONSE=$(curl -s -X POST "${API_BASE}/focus-areas" \
  -H "$AUTH_HEADER" \
  -F "data=$FOCUS_JSON" \
  -F "image=@$DUMMY_IMAGE" \
  "${DEVICE_HEADERS[@]}")
FOCUS_ID=$(echo "$FOCUS_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
[ -n "$FOCUS_ID" ] && [ "$FOCUS_ID" != "null" ] && echo "    ✓ Focus Area: $FOCUS_ID" || echo "    ✗ Failed"

# Create Province (no image needed)
echo "  - Creating Province..."
PROVINCE_JSON='{"name":{"en":"Kabul","per":"کابل","ps":"کابل"},"code":"KBL","region":{"en":"Central","per":"مرکزی","ps":"مرکزي"},"status":"active"}'
PROVINCE_RESPONSE=$(curl -s -X POST "${API_BASE}/provinces" \
  -H "$AUTH_HEADER" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d "{\"data\":\"$(echo "$PROVINCE_JSON" | sed 's/"/\\"/g')\"}")
PROVINCE_ID=$(echo "$PROVINCE_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
[ -n "$PROVINCE_ID" ] && [ "$PROVINCE_ID" != "null" ] && echo "    ✓ Province: $PROVINCE_ID" || echo "    ✗ Failed"

# Create News
echo "  - Creating News..."
NEWS_JSON='{"title":{"en":"Breaking News","per":"خبر مهم","ps":"مهم خبر"},"summary":{"en":"Summary","per":"خلاصه","ps":"خلاصه"},"content":{"en":"Content","per":"محتوا","ps":"منځپانګه"},"category":{"en":"General","per":"عمومی","ps":"عمومي"},"status":"Published"}'
NEWS_RESPONSE=$(curl -s -X POST "${API_BASE}/news" \
  -H "$AUTH_HEADER" \
  -F "data=$NEWS_JSON" \
  -F "image=@$DUMMY_IMAGE" \
  "${DEVICE_HEADERS[@]}")
NEWS_ID=$(echo "$NEWS_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
[ -n "$NEWS_ID" ] && [ "$NEWS_ID" != "null" ] && echo "    ✓ News: $NEWS_ID" || echo "    ✗ Failed"

# Create Event
echo "  - Creating Event..."
EVENT_JSON='{"title":{"en":"Community Event","per":"رویداد جامعه","ps":"ټولنیز پیښه"},"description":{"en":"Event desc","per":"توضیحات","ps":"تشریح"},"eventDate":"2025-01-15","location":{"en":"Kabul","per":"کابل","ps":"کابل"},"status":"upcoming"}'
EVENT_RESPONSE=$(curl -s -X POST "${API_BASE}/events" \
  -H "$AUTH_HEADER" \
  -F "data=$EVENT_JSON" \
  "${DEVICE_HEADERS[@]}")
EVENT_ID=$(echo "$EVENT_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
[ -n "$EVENT_ID" ] && [ "$EVENT_ID" != "null" ] && echo "    ✓ Event: $EVENT_ID" || echo "    ✗ Failed"

# Create Success Story
echo "  - Creating Success Story..."
SUCCESS_JSON='{"title":{"en":"Success Story","per":"داستان موفقیت","ps":"بریالیتوب کیسه"},"story":{"en":"Story","per":"داستان","ps":"کیسه"},"beneficiaryName":"John Doe","date":"2025-01-10"}'
SUCCESS_RESPONSE=$(curl -s -X POST "${API_BASE}/success-stories" \
  -H "$AUTH_HEADER" \
  -F "data=$SUCCESS_JSON" \
  -F "image=@$DUMMY_IMAGE" \
  "${DEVICE_HEADERS[@]}")
SUCCESS_ID=$(echo "$SUCCESS_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
[ -n "$SUCCESS_ID" ] && [ "$SUCCESS_ID" != "null" ] && echo "    ✓ Success Story: $SUCCESS_ID" || echo "    ✗ Failed"

# Create Case Study
echo "  - Creating Case Study..."
CASE_JSON='{"title":{"en":"Case Study","per":"مطالعه موردی","ps":"د قضیې مطالعه"},"description":{"en":"Description","per":"توضیحات","ps":"تشریح"},"challenge":{"en":"Challenge","per":"چالش","ps":"ننګونه"},"solution":{"en":"Solution","per":"راه حل","ps":"حل"},"results":{"en":"Results","per":"نتایج","ps":"پایلې"}}'
CASE_RESPONSE=$(curl -s -X POST "${API_BASE}/case-studies" \
  -H "$AUTH_HEADER" \
  -F "data=$CASE_JSON" \
  -F "image=@$DUMMY_IMAGE" \
  "${DEVICE_HEADERS[@]}")
CASE_ID=$(echo "$CASE_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
[ -n "$CASE_ID" ] && [ "$CASE_ID" != "null" ] && echo "    ✓ Case Study: $CASE_ID" || echo "    ✗ Failed"

# Create Annual Report
echo "  - Creating Annual Report..."
CURRENT_YEAR=$(date +%Y)
NEXT_YEAR=$((CURRENT_YEAR + 1))
REPORT_JSON="{\"year\":${NEXT_YEAR},\"title\":{\"en\":\"Annual Report ${NEXT_YEAR}\",\"per\":\"گزارش سالانه ${NEXT_YEAR}\",\"ps\":\"کلنی راپور ${NEXT_YEAR}\"},\"description\":{\"en\":\"Report desc\",\"per\":\"توضیحات\",\"ps\":\"تشریح\"}}"
REPORT_RESPONSE=$(curl -s -X POST "${API_BASE}/annual-reports" \
  -H "$AUTH_HEADER" \
  -F "data=$REPORT_JSON" \
  -F "file=@$DUMMY_IMAGE" \
  "${DEVICE_HEADERS[@]}")
REPORT_ID=$(echo "$REPORT_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
[ -n "$REPORT_ID" ] && [ "$REPORT_ID" != "null" ] && echo "    ✓ Annual Report: $REPORT_ID" || echo "    ✗ Failed"

# Create Policy
echo "  - Creating Policy..."
POLICY_JSON='{"title":{"en":"HR Policy","per":"سیاست منابع انسانی","ps":"د انساني سرچینو پالیسي"},"content":{"en":"Content","per":"محتوا","ps":"منځپانګه"},"category":{"en":"HR"},"effectiveDate":"2025-01-01","status":"active"}'
POLICY_RESPONSE=$(curl -s -X POST "${API_BASE}/policies" \
  -H "$AUTH_HEADER" \
  -F "data=$POLICY_JSON" \
  -F "file=@$DUMMY_IMAGE" \
  "${DEVICE_HEADERS[@]}")
POLICY_ID=$(echo "$POLICY_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
[ -n "$POLICY_ID" ] && [ "$POLICY_ID" != "null" ] && echo "    ✓ Policy: $POLICY_ID" || echo "    ✗ Failed"

# Create RFQ
echo "  - Creating RFQ..."
RFQ_JSON='{"title":{"en":"RFQ for Supplies","per":"درخواست قیمت","ps":"د قیمت غوښتنه"},"description":{"en":"Description","per":"توضیحات","ps":"تشریح"},"type":"RFQ","deadline":"2025-02-01","status":"published"}'
RFQ_RESPONSE=$(curl -s -X POST "${API_BASE}/rfqs" \
  -H "$AUTH_HEADER" \
  -F "data=$RFQ_JSON" \
  -F "file=@$DUMMY_IMAGE" \
  "${DEVICE_HEADERS[@]}")
RFQ_ID=$(echo "$RFQ_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
[ -n "$RFQ_ID" ] && [ "$RFQ_ID" != "null" ] && echo "    ✓ RFQ: $RFQ_ID" || echo "    ✗ Failed"

# Create Volunteer (public)
echo "  - Creating Volunteer..."
VOLUNTEER_RESPONSE=$(curl -s -X POST "${API_BASE}/volunteers" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{"name":"Jane Doe","email":"jane@example.com","phone":"+93 70 123 4567","skills":["teaching"],"availability":"Full time","status":"pending"}')
VOLUNTEER_ID=$(echo "$VOLUNTEER_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
[ -n "$VOLUNTEER_ID" ] && [ "$VOLUNTEER_ID" != "null" ] && echo "    ✓ Volunteer: $VOLUNTEER_ID" || echo "    ✗ Failed"

# Create Complaint (public)
echo "  - Creating Complaint..."
COMPLAINT_RESPONSE=$(curl -s -X POST "${API_BASE}/complaints" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{"type":"complaint","category":"service","subject":"Service Issue","description":"Description","complainantName":"Test User","email":"test@example.com","phone":"+93 70 123 4567","status":"new"}')
COMPLAINT_ID=$(echo "$COMPLAINT_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
[ -n "$COMPLAINT_ID" ] && [ "$COMPLAINT_ID" != "null" ] && echo "    ✓ Complaint: $COMPLAINT_ID" || echo "    ✗ Failed"

# Create FAQ
echo "  - Creating FAQ..."
FAQ_JSON='{"question":{"en":"What is MMO?","per":"MMO چیست؟","ps":"MMO څه دی؟"},"answer":{"en":"MMO is an NGO","per":"MMO یک سازمان غیردولتی است","ps":"MMO یو غیر دولتي سازمان دی"},"category":"general","status":"Published"}'
FAQ_RESPONSE=$(curl -s -X POST "${API_BASE}/faqs" \
  -H "$AUTH_HEADER" \
  -F "data=$FAQ_JSON" \
  "${DEVICE_HEADERS[@]}")
FAQ_ID=$(echo "$FAQ_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
[ -n "$FAQ_ID" ] && [ "$FAQ_ID" != "null" ] && echo "    ✓ FAQ: $FAQ_ID" || echo "    ✗ Failed"

# Create Team Member
echo "  - Creating Team Member..."
TEAM_JSON='{"name":{"en":"John Smith","per":"جان اسمیت","ps":"جان اسمیت"},"position":{"en":"Executive Director","per":"مدیر اجرایی","ps":"اجرایوي مدیر"},"role":"Executive","status":"Published"}'
TEAM_RESPONSE=$(curl -s -X POST "${API_BASE}/team-members" \
  -H "$AUTH_HEADER" \
  -F "data=$TEAM_JSON" \
  -F "image=@$DUMMY_IMAGE" \
  "${DEVICE_HEADERS[@]}")
TEAM_ID=$(echo "$TEAM_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
[ -n "$TEAM_ID" ] && [ "$TEAM_ID" != "null" ] && echo "    ✓ Team Member: $TEAM_ID" || echo "    ✗ Failed"

# Create Opportunity
echo "  - Creating Opportunity..."
OPP_JSON='{"title":{"en":"Program Manager","per":"مدیر برنامه","ps":"د پروګرام مدیر"},"type":"job","description":{"en":"Description","per":"توضیحات","ps":"تشریح"},"status":"Active"}'
OPP_RESPONSE=$(curl -s -X POST "${API_BASE}/opportunities" \
  -H "$AUTH_HEADER" \
  -F "data=$OPP_JSON" \
  "${DEVICE_HEADERS[@]}")
OPP_ID=$(echo "$OPP_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
[ -n "$OPP_ID" ] && [ "$OPP_ID" != "null" ] && echo "    ✓ Opportunity: $OPP_ID" || echo "    ✗ Failed"

# Create Article
echo "  - Creating Article..."
ARTICLE_JSON='{"title":{"en":"Progress Report 2024","per":"گزارش پیشرفت","ps":"پرمختګ راپور"},"content":{"en":"Content","per":"محتوا","ps":"منځپانګه"},"reportType":{"en":"Progress Report"},"status":"published"}'
ARTICLE_RESPONSE=$(curl -s -X POST "${API_BASE}/articles" \
  -H "$AUTH_HEADER" \
  -F "data=$ARTICLE_JSON" \
  "${DEVICE_HEADERS[@]}")
ARTICLE_ID=$(echo "$ARTICLE_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
[ -n "$ARTICLE_ID" ] && [ "$ARTICLE_ID" != "null" ] && echo "    ✓ Article: $ARTICLE_ID" || echo "    ✗ Failed"

# Create Contact
echo "  - Creating Contact..."
CONTACT_RESPONSE=$(curl -s -X POST "${API_BASE}/contact" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{"name":"Test User","email":"test@example.com","subject":"Test Subject","message":"Test message","type":"contact"}')
CONTACT_ID=$(echo "$CONTACT_RESPONSE" | jq -r '.data._id // .data.id // empty' 2>/dev/null)
[ -n "$CONTACT_ID" ] && [ "$CONTACT_ID" != "null" ] && echo "    ✓ Contact: $CONTACT_ID" || echo "    ✗ Failed"

echo ""
echo "=== Summary ==="
echo "Program: ${PROGRAM_ID:-N/A}"
echo "Focus Area: ${FOCUS_ID:-N/A}"
echo "Province: ${PROVINCE_ID:-N/A}"
echo "News: ${NEWS_ID:-N/A}"
echo "Event: ${EVENT_ID:-N/A}"
echo "Success Story: ${SUCCESS_ID:-N/A}"
echo "Case Study: ${CASE_ID:-N/A}"
echo "Annual Report: ${REPORT_ID:-N/A}"
echo "Policy: ${POLICY_ID:-N/A}"
echo "RFQ: ${RFQ_ID:-N/A}"
echo "Volunteer: ${VOLUNTEER_ID:-N/A}"
echo "Complaint: ${COMPLAINT_ID:-N/A}"
echo "FAQ: ${FAQ_ID:-N/A}"
echo "Team Member: ${TEAM_ID:-N/A}"
echo "Opportunity: ${OPP_ID:-N/A}"
echo "Article: ${ARTICLE_ID:-N/A}"
echo "Contact: ${CONTACT_ID:-N/A}"
echo ""
echo "=== All Tests Completed! ==="


