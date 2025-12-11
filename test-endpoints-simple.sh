#!/bin/bash

# Simple endpoint testing script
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
curl -s "${BASE_URL}/api/health" "${DEVICE_HEADERS[@]}" | jq '.' 2>/dev/null || curl -s "${BASE_URL}/api/health" "${DEVICE_HEADERS[@]}"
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
echo "  - About:"
curl -s "${API_BASE}/about" "${DEVICE_HEADERS[@]}" | jq '.success' 2>/dev/null || echo "Failed"
echo "  - News:"
curl -s "${API_BASE}/news" "${DEVICE_HEADERS[@]}" | jq '.success' 2>/dev/null || echo "Failed"
echo "  - Events:"
curl -s "${API_BASE}/events" "${DEVICE_HEADERS[@]}" | jq '.success' 2>/dev/null || echo "Failed"
echo "  - Programs:"
curl -s "${API_BASE}/programs" "${DEVICE_HEADERS[@]}" | jq '.success' 2>/dev/null || echo "Failed"
echo "  - Focus Areas:"
curl -s "${API_BASE}/focus-areas" "${DEVICE_HEADERS[@]}" | jq '.success' 2>/dev/null || echo "Failed"
echo "  - Provinces:"
curl -s "${API_BASE}/provinces" "${DEVICE_HEADERS[@]}" | jq '.success' 2>/dev/null || echo "Failed"
echo "  - Success Stories:"
curl -s "${API_BASE}/success-stories" "${DEVICE_HEADERS[@]}" | jq '.success' 2>/dev/null || echo "Failed"
echo "  - Case Studies:"
curl -s "${API_BASE}/case-studies" "${DEVICE_HEADERS[@]}" | jq '.success' 2>/dev/null || echo "Failed"
echo "  - Annual Reports:"
curl -s "${API_BASE}/annual-reports" "${DEVICE_HEADERS[@]}" | jq '.success' 2>/dev/null || echo "Failed"
echo "  - Policies:"
curl -s "${API_BASE}/policies" "${DEVICE_HEADERS[@]}" | jq '.success' 2>/dev/null || echo "Failed"
echo "  - RFQs:"
curl -s "${API_BASE}/rfqs" "${DEVICE_HEADERS[@]}" | jq '.success' 2>/dev/null || echo "Failed"
echo "  - Volunteers:"
curl -s "${API_BASE}/volunteers" "${DEVICE_HEADERS[@]}" | jq '.success' 2>/dev/null || echo "Failed"
echo "  - Complaints:"
curl -s "${API_BASE}/complaints" -H "$AUTH_HEADER" "${DEVICE_HEADERS[@]}" | jq '.success' 2>/dev/null || echo "Failed"
echo "  - Organization Profile:"
curl -s "${API_BASE}/organization-profile" "${DEVICE_HEADERS[@]}" | jq '.success' 2>/dev/null || echo "Failed"
echo "  - Gallery:"
curl -s "${API_BASE}/gallery" "${DEVICE_HEADERS[@]}" | jq '.success' 2>/dev/null || echo "Failed"
echo "  - FAQs:"
curl -s "${API_BASE}/faqs" "${DEVICE_HEADERS[@]}" | jq '.success' 2>/dev/null || echo "Failed"
echo "  - Team Members:"
curl -s "${API_BASE}/team-members" "${DEVICE_HEADERS[@]}" | jq '.success' 2>/dev/null || echo "Failed"
echo "  - Opportunities:"
curl -s "${API_BASE}/opportunities" "${DEVICE_HEADERS[@]}" | jq '.success' 2>/dev/null || echo "Failed"
echo "  - Articles/Reports:"
curl -s "${API_BASE}/articles" "${DEVICE_HEADERS[@]}" | jq '.success' 2>/dev/null || echo "Failed"
echo ""

# 4. Create dummy data
echo "4. Creating dummy data:"

# Create Program
echo "  - Creating Program..."
PROGRAM_RESPONSE=$(curl -s -X POST "${API_BASE}/programs" \
  -H "$AUTH_HEADER" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{
    "data": "{\"name\":{\"en\":\"Education Program\",\"per\":\"برنامه آموزش\",\"ps\":\"د زده کړو پروګرام\"},\"description\":{\"en\":\"Education for all children\",\"per\":\"آموزش برای همه کودکان\",\"ps\":\"زده کړه د ټولو ماشومانو لپاره\"},\"startDate\":\"2025-01-01\",\"status\":\"active\",\"beneficiaries\":1000,\"budget\":50000}"
  }')
PROGRAM_ID=$(echo "$PROGRAM_RESPONSE" | jq -r '.data._id' 2>/dev/null)
echo "    Program ID: $PROGRAM_ID"

# Create Focus Area
echo "  - Creating Focus Area..."
FOCUS_RESPONSE=$(curl -s -X POST "${API_BASE}/focus-areas" \
  -H "$AUTH_HEADER" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{
    "data": "{\"name\":{\"en\":\"Education\",\"per\":\"آموزش\",\"ps\":\"زده کړه\"},\"description\":{\"en\":\"Education focus area\",\"per\":\"حوزه آموزش\",\"ps\":\"د زده کړو ساحه\"}}"
  }')
FOCUS_ID=$(echo "$FOCUS_RESPONSE" | jq -r '.data._id' 2>/dev/null)
echo "    Focus Area ID: $FOCUS_ID"

# Create Province
echo "  - Creating Province..."
PROVINCE_RESPONSE=$(curl -s -X POST "${API_BASE}/provinces" \
  -H "$AUTH_HEADER" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{
    "data": "{\"name\":{\"en\":\"Kabul\",\"per\":\"کابل\",\"ps\":\"کابل\"},\"code\":\"KBL\",\"region\":{\"en\":\"Central\",\"per\":\"مرکزی\",\"ps\":\"مرکزي\"},\"status\":\"active\",\"beneficiaries\":500}"
  }')
PROVINCE_ID=$(echo "$PROVINCE_RESPONSE" | jq -r '.data._id' 2>/dev/null)
echo "    Province ID: $PROVINCE_ID"

# Create News
echo "  - Creating News..."
NEWS_RESPONSE=$(curl -s -X POST "${API_BASE}/news" \
  -H "$AUTH_HEADER" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{
    "data": "{\"title\":{\"en\":\"Breaking News\",\"per\":\"خبر مهم\",\"ps\":\"مهم خبر\"},\"summary\":{\"en\":\"News summary\",\"per\":\"خلاصه خبر\",\"ps\":\"د خبر خلاصه\"},\"content\":{\"en\":\"Full news content here\",\"per\":\"محتوا\",\"ps\":\"منځپانګه\"},\"category\":{\"en\":\"General\",\"per\":\"عمومی\",\"ps\":\"عمومي\"},\"status\":\"Published\"}"
  }')
NEWS_ID=$(echo "$NEWS_RESPONSE" | jq -r '.data._id' 2>/dev/null)
echo "    News ID: $NEWS_ID"

# Create Event
echo "  - Creating Event..."
EVENT_RESPONSE=$(curl -s -X POST "${API_BASE}/events" \
  -H "$AUTH_HEADER" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{
    "data": "{\"title\":{\"en\":\"Community Event\",\"per\":\"رویداد جامعه\",\"ps\":\"ټولنیز پیښه\"},\"description\":{\"en\":\"Event description\",\"per\":\"توضیحات\",\"ps\":\"تشریح\"},\"eventDate\":\"2025-01-15\",\"location\":{\"en\":\"Kabul\",\"per\":\"کابل\",\"ps\":\"کابل\"},\"status\":\"upcoming\"}"
  }')
EVENT_ID=$(echo "$EVENT_RESPONSE" | jq -r '.data._id' 2>/dev/null)
echo "    Event ID: $EVENT_ID"

# Create Success Story
echo "  - Creating Success Story..."
SUCCESS_RESPONSE=$(curl -s -X POST "${API_BASE}/success-stories" \
  -H "$AUTH_HEADER" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{
    "data": "{\"title\":{\"en\":\"Success Story 1\",\"per\":\"داستان موفقیت\",\"ps\":\"بریالیتوب کیسه\"},\"story\":{\"en\":\"A success story\",\"per\":\"داستان موفقیت\",\"ps\":\"بریالیتوب کیسه\"},\"beneficiaryName\":\"John Doe\",\"date\":\"2025-01-10\"}"
  }')
SUCCESS_ID=$(echo "$SUCCESS_RESPONSE" | jq -r '.data._id' 2>/dev/null)
echo "    Success Story ID: $SUCCESS_ID"

# Create Case Study
echo "  - Creating Case Study..."
CASE_RESPONSE=$(curl -s -X POST "${API_BASE}/case-studies" \
  -H "$AUTH_HEADER" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{
    "data": "{\"title\":{\"en\":\"Case Study 1\",\"per\":\"مطالعه موردی\",\"ps\":\"د قضیې مطالعه\"},\"description\":{\"en\":\"Case description\",\"per\":\"توضیحات\",\"ps\":\"تشریح\"},\"challenge\":{\"en\":\"Challenge\",\"per\":\"چالش\",\"ps\":\"ننګونه\"},\"solution\":{\"en\":\"Solution\",\"per\":\"راه حل\",\"ps\":\"حل\"},\"results\":{\"en\":\"Results\",\"per\":\"نتایج\",\"ps\":\"پایلې\"}}"
  }')
CASE_ID=$(echo "$CASE_RESPONSE" | jq -r '.data._id' 2>/dev/null)
echo "    Case Study ID: $CASE_ID"

# Create Annual Report
echo "  - Creating Annual Report..."
REPORT_RESPONSE=$(curl -s -X POST "${API_BASE}/annual-reports" \
  -H "$AUTH_HEADER" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{
    "data": "{\"year\":2024,\"title\":{\"en\":\"Annual Report 2024\",\"per\":\"گزارش سالانه 2024\",\"ps\":\"کلنی راپور 2024\"},\"description\":{\"en\":\"Annual report description\",\"per\":\"توضیحات گزارش\",\"ps\":\"د راپور تشریح\"}}"
  }')
REPORT_ID=$(echo "$REPORT_RESPONSE" | jq -r '.data._id' 2>/dev/null)
echo "    Annual Report ID: $REPORT_ID"

# Create Policy
echo "  - Creating Policy..."
POLICY_RESPONSE=$(curl -s -X POST "${API_BASE}/policies" \
  -H "$AUTH_HEADER" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{
    "data": "{\"title\":{\"en\":\"HR Policy\",\"per\":\"سیاست منابع انسانی\",\"ps\":\"د انساني سرچینو پالیسي\"},\"content\":{\"en\":\"Policy content\",\"per\":\"محتوا\",\"ps\":\"منځپانګه\"},\"category\":{\"en\":\"HR\"},\"effectiveDate\":\"2025-01-01\",\"status\":\"active\"}"
  }')
POLICY_ID=$(echo "$POLICY_RESPONSE" | jq -r '.data._id' 2>/dev/null)
echo "    Policy ID: $POLICY_ID"

# Create RFQ
echo "  - Creating RFQ..."
RFQ_RESPONSE=$(curl -s -X POST "${API_BASE}/rfqs" \
  -H "$AUTH_HEADER" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{
    "data": "{\"title\":{\"en\":\"RFQ for Supplies\",\"per\":\"درخواست قیمت\",\"ps\":\"د قیمت غوښتنه\"},\"description\":{\"en\":\"RFQ description\",\"per\":\"توضیحات\",\"ps\":\"تشریح\"},\"type\":\"RFQ\",\"deadline\":\"2025-02-01\",\"status\":\"published\"}"
  }')
RFQ_ID=$(echo "$RFQ_RESPONSE" | jq -r '.data._id' 2>/dev/null)
echo "    RFQ ID: $RFQ_ID"

# Create Volunteer (public)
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
VOLUNTEER_ID=$(echo "$VOLUNTEER_RESPONSE" | jq -r '.data._id' 2>/dev/null)
echo "    Volunteer ID: $VOLUNTEER_ID"

# Create Complaint (public)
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
COMPLAINT_ID=$(echo "$COMPLAINT_RESPONSE" | jq -r '.data._id' 2>/dev/null)
echo "    Complaint ID: $COMPLAINT_ID"

# Create FAQ
echo "  - Creating FAQ..."
FAQ_RESPONSE=$(curl -s -X POST "${API_BASE}/faqs" \
  -H "$AUTH_HEADER" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{
    "data": "{\"question\":{\"en\":\"What is MMO?\",\"per\":\"MMO چیست؟\",\"ps\":\"MMO څه دی؟\"},\"answer\":{\"en\":\"MMO is an NGO\",\"per\":\"MMO یک سازمان غیردولتی است\",\"ps\":\"MMO یو غیر دولتي سازمان دی\"},\"category\":\"general\",\"status\":\"Published\"}"
  }')
FAQ_ID=$(echo "$FAQ_RESPONSE" | jq -r '.data._id' 2>/dev/null)
echo "    FAQ ID: $FAQ_ID"

# Create Team Member
echo "  - Creating Team Member..."
TEAM_RESPONSE=$(curl -s -X POST "${API_BASE}/team-members" \
  -H "$AUTH_HEADER" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{
    "data": "{\"name\":{\"en\":\"John Smith\",\"per\":\"جان اسمیت\",\"ps\":\"جان اسمیت\"},\"position\":{\"en\":\"Executive Director\",\"per\":\"مدیر اجرایی\",\"ps\":\"اجرایوي مدیر\"},\"role\":\"Executive\",\"status\":\"Published\"}"
  }')
TEAM_ID=$(echo "$TEAM_RESPONSE" | jq -r '.data._id' 2>/dev/null)
echo "    Team Member ID: $TEAM_ID"

# Create Opportunity
echo "  - Creating Opportunity..."
OPP_RESPONSE=$(curl -s -X POST "${API_BASE}/opportunities" \
  -H "$AUTH_HEADER" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{
    "data": "{\"title\":{\"en\":\"Program Manager Position\",\"per\":\"موقعیت مدیر برنامه\",\"ps\":\"د پروګرام مدیر مقام\"},\"type\":\"job\",\"description\":{\"en\":\"Job description\",\"per\":\"توضیحات شغل\",\"ps\":\"د دندې تشریح\"},\"status\":\"Active\"}"
  }')
OPP_ID=$(echo "$OPP_RESPONSE" | jq -r '.data._id' 2>/dev/null)
echo "    Opportunity ID: $OPP_ID"

# Create Article/Report
echo "  - Creating Article/Report..."
ARTICLE_RESPONSE=$(curl -s -X POST "${API_BASE}/articles" \
  -H "$AUTH_HEADER" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{
    "data": "{\"title\":{\"en\":\"Progress Report 2024\",\"per\":\"گزارش پیشرفت\",\"ps\":\"پرمختګ راپور\"},\"content\":{\"en\":\"Report content\",\"per\":\"محتوا\",\"ps\":\"منځپانګه\"},\"reportType\":{\"en\":\"Progress Report\"},\"status\":\"published\"}"
  }')
ARTICLE_ID=$(echo "$ARTICLE_RESPONSE" | jq -r '.data._id' 2>/dev/null)
echo "    Article ID: $ARTICLE_ID"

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
CONTACT_ID=$(echo "$CONTACT_RESPONSE" | jq -r '.data._id' 2>/dev/null)
echo "    Contact ID: $CONTACT_ID"

echo ""
echo "=== Testing UPDATE endpoints ==="

# Update Program
if [ -n "$PROGRAM_ID" ] && [ "$PROGRAM_ID" != "null" ]; then
  echo "  - Updating Program $PROGRAM_ID..."
  curl -s -X PUT "${API_BASE}/programs/${PROGRAM_ID}" \
    -H "$AUTH_HEADER" \
    -H "Content-Type: application/json" \
    "${DEVICE_HEADERS[@]}" \
    -d '{
      "data": "{\"name\":{\"en\":\"Updated Education Program\"},\"status\":\"active\"}"
    }' | jq '.success' 2>/dev/null || echo "Failed"
fi

# Update News
if [ -n "$NEWS_ID" ] && [ "$NEWS_ID" != "null" ]; then
  echo "  - Updating News $NEWS_ID..."
  curl -s -X PUT "${API_BASE}/news/${NEWS_ID}" \
    -H "$AUTH_HEADER" \
    -H "Content-Type: application/json" \
    "${DEVICE_HEADERS[@]}" \
    -d '{
      "data": "{\"title\":{\"en\":\"Updated News Title\"}}"
    }' | jq '.success' 2>/dev/null || echo "Failed"
fi

echo ""
echo "=== Testing DELETE endpoints ==="

# Delete test items (optional - comment out if you want to keep data)
# echo "  - Deleting test items..."
# if [ -n "$PROGRAM_ID" ] && [ "$PROGRAM_ID" != "null" ]; then
#   curl -s -X DELETE "${API_BASE}/programs/${PROGRAM_ID}" \
#     -H "$AUTH_HEADER" \
#     "${DEVICE_HEADERS[@]}" | jq '.success' 2>/dev/null || echo "Failed"
# fi

echo ""
echo "=== All Tests Completed! ==="

