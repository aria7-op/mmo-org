#!/bin/bash

# Comprehensive test script for all NGO backend endpoints
# Tests all routes and inserts dummy data

BASE_URL="http://localhost:5000"
API_BASE="${BASE_URL}/bck"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}=== NGO Backend API Testing Script ===${NC}\n"

# Test health endpoint first
echo -e "${YELLOW}1. Testing Health Endpoint...${NC}"
HEALTH=$(curl -s "${API_BASE}/health" "${DEVICE_HEADERS[@]}")
echo "$HEALTH" | jq '.' 2>/dev/null || echo "$HEALTH"
echo ""

# Login to get auth token
echo -e "${YELLOW}2. Logging in as admin...${NC}"
LOGIN_RESPONSE=$(curl -s -X POST "${API_BASE}/admin/auth/login" \
  -H "Content-Type: application/json" \
  "${DEVICE_HEADERS[@]}" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }')

TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.data.token' 2>/dev/null)
if [ "$TOKEN" == "null" ] || [ -z "$TOKEN" ]; then
  echo -e "${RED}Login failed!${NC}"
  echo "$LOGIN_RESPONSE" | jq '.' 2>/dev/null || echo "$LOGIN_RESPONSE"
  exit 1
fi
echo -e "${GREEN}✓ Login successful! Token: ${TOKEN:0:20}...${NC}\n"

# Common headers
AUTH_HEADER="Authorization: Bearer $TOKEN"
DEVICE_HEADERS=(
  -H "X-Device-Id: test-device-123"
  -H "X-Device-Model: Test Device"
  -H "X-Browser-Fingerprint: test-fingerprint-123"
  -H "X-Hardware-Serial: test-serial-123"
)

# Function to test endpoint
test_endpoint() {
  local method=$1
  local endpoint=$2
  local data=$3
  local description=$4
  
  echo -e "${YELLOW}Testing: $method $endpoint${NC}"
  if [ -n "$description" ]; then
    echo -e "  Description: $description"
  fi
  
  if [ "$method" == "GET" ]; then
    RESPONSE=$(curl -s -X GET "${API_BASE}${endpoint}" \
      -H "$AUTH_HEADER" \
      "${DEVICE_HEADERS[@]}")
  elif [ "$method" == "POST" ]; then
    RESPONSE=$(curl -s -X POST "${API_BASE}${endpoint}" \
      -H "$AUTH_HEADER" \
      -H "Content-Type: application/json" \
      "${DEVICE_HEADERS[@]}" \
      -d "$data")
  elif [ "$method" == "PUT" ]; then
    RESPONSE=$(curl -s -X PUT "${API_BASE}${endpoint}" \
      -H "$AUTH_HEADER" \
      -H "Content-Type: application/json" \
      "${DEVICE_HEADERS[@]}" \
      -d "$data")
  elif [ "$method" == "DELETE" ]; then
    RESPONSE=$(curl -s -X DELETE "${API_BASE}${endpoint}" \
      -H "$AUTH_HEADER" \
      "${DEVICE_HEADERS[@]}")
  fi
  
  SUCCESS=$(echo "$RESPONSE" | jq -r '.success' 2>/dev/null)
  if [ "$SUCCESS" == "true" ]; then
    echo -e "${GREEN}✓ Success${NC}"
    echo "$RESPONSE" | jq '.' 2>/dev/null | head -20
  else
    echo -e "${RED}✗ Failed${NC}"
    echo "$RESPONSE" | jq '.' 2>/dev/null || echo "$RESPONSE"
  fi
  echo ""
}

# Test About endpoint
echo -e "${GREEN}=== Testing About Endpoints ===${NC}"
test_endpoint "GET" "/about" "" "Get about information"
test_endpoint "POST" "/about" '{
  "data": "{\"mission\":{\"en\":\"Our mission is to empower communities\",\"per\":\"ماموریت ما\",\"ps\":\"زموږ موخه\"},\"vision\":{\"en\":\"A better future\",\"per\":\"آینده بهتر\",\"ps\":\"غوره راتلونکی\"},\"story\":{\"en\":\"Our story\",\"per\":\"داستان ما\",\"ps\":\"زموږ کیسه\"}}"
}' "Create about information"

# Test News endpoints
echo -e "${GREEN}=== Testing News Endpoints ===${NC}"
test_endpoint "GET" "/news" "" "Get all news"
NEWS_DATA='{
  "data": "{\"title\":{\"en\":\"Breaking News\",\"per\":\"خبر مهم\",\"ps\":\"مهم خبر\"},\"summary\":{\"en\":\"Summary\",\"per\":\"خلاصه\",\"ps\":\"خلاصه\"},\"content\":{\"en\":\"Content here\",\"per\":\"محتوا\",\"ps\":\"منځپانګه\"},\"category\":{\"en\":\"General\",\"per\":\"عمومی\",\"ps\":\"عمومي\"},\"status\":\"Published\"}"
}'
test_endpoint "POST" "/news" "$NEWS_DATA" "Create news article"

# Test Events endpoints
echo -e "${GREEN}=== Testing Events Endpoints ===${NC}"
test_endpoint "GET" "/events" "" "Get all events"
EVENT_DATA='{
  "data": "{\"title\":{\"en\":\"Community Event\",\"per\":\"رویداد جامعه\",\"ps\":\"ټولنیز پیښه\"},\"description\":{\"en\":\"Event description\",\"per\":\"توضیحات\",\"ps\":\"تشریح\"},\"eventDate\":\"2025-01-15\",\"location\":{\"en\":\"Kabul\",\"per\":\"کابل\",\"ps\":\"کابل\"},\"status\":\"upcoming\"}"
}'
test_endpoint "POST" "/events" "$EVENT_DATA" "Create event"

# Test Programs endpoints
echo -e "${GREEN}=== Testing Programs Endpoints ===${NC}"
test_endpoint "GET" "/programs" "" "Get all programs"
PROGRAM_DATA='{
  "data": "{\"name\":{\"en\":\"Education Program\",\"per\":\"برنامه آموزش\",\"ps\":\"د زده کړو پروګرام\"},\"description\":{\"en\":\"Education for all\",\"per\":\"آموزش برای همه\",\"ps\":\"زده کړه د ټولو لپاره\"},\"startDate\":\"2025-01-01\",\"status\":\"active\"}"
}'
test_endpoint "POST" "/programs" "$PROGRAM_DATA" "Create program"

# Test Focus Areas endpoints
echo -e "${GREEN}=== Testing Focus Areas Endpoints ===${NC}"
test_endpoint "GET" "/focus-areas" "" "Get all focus areas"
FOCUS_DATA='{
  "data": "{\"name\":{\"en\":\"Education\",\"per\":\"آموزش\",\"ps\":\"زده کړه\"},\"description\":{\"en\":\"Education focus area\",\"per\":\"حوزه آموزش\",\"ps\":\"د زده کړو ساحه\"}}"
}'
test_endpoint "POST" "/focus-areas" "$FOCUS_DATA" "Create focus area"

# Test Provinces endpoints
echo -e "${GREEN}=== Testing Provinces Endpoints ===${NC}"
test_endpoint "GET" "/provinces" "" "Get all provinces"
PROVINCE_DATA='{
  "data": "{\"name\":{\"en\":\"Kabul\",\"per\":\"کابل\",\"ps\":\"کابل\"},\"code\":\"KBL\",\"region\":{\"en\":\"Central\",\"per\":\"مرکزی\",\"ps\":\"مرکزي\"},\"status\":\"active\"}"
}'
test_endpoint "POST" "/provinces" "$PROVINCE_DATA" "Create province"

# Test Success Stories endpoints
echo -e "${GREEN}=== Testing Success Stories Endpoints ===${NC}"
test_endpoint "GET" "/success-stories" "" "Get all success stories"
SUCCESS_DATA='{
  "data": "{\"title\":{\"en\":\"Success Story 1\",\"per\":\"داستان موفقیت\",\"ps\":\"بریالیتوب کیسه\"},\"story\":{\"en\":\"A success story\",\"per\":\"داستان موفقیت\",\"ps\":\"بریالیتوب کیسه\"},\"beneficiaryName\":\"John Doe\",\"date\":\"2025-01-10\"}"
}'
test_endpoint "POST" "/success-stories" "$SUCCESS_DATA" "Create success story"

# Test Case Studies endpoints
echo -e "${GREEN}=== Testing Case Studies Endpoints ===${NC}"
test_endpoint "GET" "/case-studies" "" "Get all case studies"
CASE_DATA='{
  "data": "{\"title\":{\"en\":\"Case Study 1\",\"per\":\"مطالعه موردی\",\"ps\":\"د قضیې مطالعه\"},\"description\":{\"en\":\"Case description\",\"per\":\"توضیحات\",\"ps\":\"تشریح\"},\"challenge\":{\"en\":\"Challenge\",\"per\":\"چالش\",\"ps\":\"ننګونه\"},\"solution\":{\"en\":\"Solution\",\"per\":\"راه حل\",\"ps\":\"حل\"},\"results\":{\"en\":\"Results\",\"per\":\"نتایج\",\"ps\":\"پایلې\"}}"
}'
test_endpoint "POST" "/case-studies" "$CASE_DATA" "Create case study"

# Test Annual Reports endpoints
echo -e "${GREEN}=== Testing Annual Reports Endpoints ===${NC}"
test_endpoint "GET" "/annual-reports" "" "Get all annual reports"
REPORT_DATA='{
  "data": "{\"year\":2024,\"title\":{\"en\":\"Annual Report 2024\",\"per\":\"گزارش سالانه 2024\",\"ps\":\"کلنی راپور 2024\"},\"description\":{\"en\":\"Annual report description\",\"per\":\"توضیحات گزارش\",\"ps\":\"د راپور تشریح\"}}"
}'
test_endpoint "POST" "/annual-reports" "$REPORT_DATA" "Create annual report"

# Test Policies endpoints
echo -e "${GREEN}=== Testing Policies Endpoints ===${NC}"
test_endpoint "GET" "/policies" "" "Get all policies"
POLICY_DATA='{
  "data": "{\"title\":{\"en\":\"HR Policy\",\"per\":\"سیاست منابع انسانی\",\"ps\":\"د انساني سرچینو پالیسي\"},\"content\":{\"en\":\"Policy content\",\"per\":\"محتوا\",\"ps\":\"منځپانګه\"},\"category\":{\"en\":\"HR\"},\"effectiveDate\":\"2025-01-01\",\"status\":\"active\"}"
}'
test_endpoint "POST" "/policies" "$POLICY_DATA" "Create policy"

# Test RFQs endpoints
echo -e "${GREEN}=== Testing RFQs Endpoints ===${NC}"
test_endpoint "GET" "/rfqs" "" "Get all RFQs"
RFQ_DATA='{
  "data": "{\"title\":{\"en\":\"RFQ for Supplies\",\"per\":\"درخواست قیمت\",\"ps\":\"د قیمت غوښتنه\"},\"description\":{\"en\":\"RFQ description\",\"per\":\"توضیحات\",\"ps\":\"تشریح\"},\"type\":\"RFQ\",\"deadline\":\"2025-02-01\",\"status\":\"published\"}"
}'
test_endpoint "POST" "/rfqs" "$RFQ_DATA" "Create RFQ"

# Test Volunteers endpoints (public POST)
echo -e "${GREEN}=== Testing Volunteers Endpoints ===${NC}"
test_endpoint "GET" "/volunteers" "" "Get all volunteers"
VOLUNTEER_DATA='{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "phone": "+93 70 123 4567",
  "skills": ["teaching", "management"],
  "availability": "Full time",
  "status": "pending"
}'
test_endpoint "POST" "/volunteers" "$VOLUNTEER_DATA" "Create volunteer (public)"

# Test Complaints endpoints (public POST)
echo -e "${GREEN}=== Testing Complaints Endpoints ===${NC}"
test_endpoint "GET" "/complaints" "" "Get all complaints"
COMPLAINT_DATA='{
  "type": "complaint",
  "category": "service",
  "subject": "Service Issue",
  "description": "Description of complaint",
  "complainantName": "Test User",
  "email": "test@example.com",
  "phone": "+93 70 123 4567",
  "status": "new"
}'
test_endpoint "POST" "/complaints" "$COMPLAINT_DATA" "Create complaint (public)"

# Test Organization Profile endpoints
echo -e "${GREEN}=== Testing Organization Profile Endpoints ===${NC}"
test_endpoint "GET" "/organization-profile" "" "Get organization profile"
ORG_DATA='{
  "data": "{\"profile\":{\"en\":\"Organization profile\",\"per\":\"پروفایل سازمان\",\"ps\":\"د سازمان پروفایل\"}}"
}'
test_endpoint "POST" "/organization-profile" "$ORG_DATA" "Create organization profile"

# Test Gallery endpoints
echo -e "${GREEN}=== Testing Gallery Endpoints ===${NC}"
test_endpoint "GET" "/gallery" "" "Get all gallery items"

# Test FAQs endpoints
echo -e "${GREEN}=== Testing FAQs Endpoints ===${NC}"
test_endpoint "GET" "/faqs" "" "Get all FAQs"
FAQ_DATA='{
  "data": "{\"question\":{\"en\":\"What is MMO?\",\"per\":\"MMO چیست؟\",\"ps\":\"MMO څه دی؟\"},\"answer\":{\"en\":\"MMO is an NGO\",\"per\":\"MMO یک سازمان غیردولتی است\",\"ps\":\"MMO یو غیر دولتي سازمان دی\"},\"category\":\"general\",\"status\":\"Published\"}"
}'
test_endpoint "POST" "/faqs" "$FAQ_DATA" "Create FAQ"

# Test Team Members endpoints
echo -e "${GREEN}=== Testing Team Members Endpoints ===${NC}"
test_endpoint "GET" "/team-members" "" "Get all team members"
TEAM_DATA='{
  "data": "{\"name\":{\"en\":\"John Smith\",\"per\":\"جان اسمیت\",\"ps\":\"جان اسمیت\"},\"position\":{\"en\":\"Executive Director\",\"per\":\"مدیر اجرایی\",\"ps\":\"اجرایوي مدیر\"},\"role\":\"Executive\",\"status\":\"Published\"}"
}'
test_endpoint "POST" "/team-members" "$TEAM_DATA" "Create team member"

# Test Opportunities endpoints
echo -e "${GREEN}=== Testing Opportunities Endpoints ===${NC}"
test_endpoint "GET" "/opportunities" "" "Get all opportunities"
OPP_DATA='{
  "data": "{\"title\":{\"en\":\"Program Manager Position\",\"per\":\"موقعیت مدیر برنامه\",\"ps\":\"د پروګرام مدیر مقام\"},\"type\":\"job\",\"description\":{\"en\":\"Job description\",\"per\":\"توضیحات شغل\",\"ps\":\"د دندې تشریح\"},\"status\":\"Active\"}"
}'
test_endpoint "POST" "/opportunities" "$OPP_DATA" "Create opportunity"

# Test Contact endpoints
echo -e "${GREEN}=== Testing Contact Endpoints ===${NC}"
test_endpoint "GET" "/contact" "" "Get all contacts"
CONTACT_DATA='{
  "name": "Test User",
  "email": "test@example.com",
  "subject": "Test Subject",
  "message": "Test message content",
  "type": "contact"
}'
test_endpoint "POST" "/contact" "$CONTACT_DATA" "Create contact (public)"

# Test Articles/Reports endpoints
echo -e "${GREEN}=== Testing Articles/Reports Endpoints ===${NC}"
test_endpoint "GET" "/articles" "" "Get all articles/reports"
ARTICLE_DATA='{
  "data": "{\"title\":{\"en\":\"Annual Report 2024\",\"per\":\"گزارش سالانه\",\"ps\":\"کلنی راپور\"},\"content\":{\"en\":\"Report content\",\"per\":\"محتوا\",\"ps\":\"منځپانګه\"},\"reportType\":{\"en\":\"Annual Report\"},\"status\":\"published\"}"
}'
test_endpoint "POST" "/articles" "$ARTICLE_DATA" "Create article/report"

# Test Dashboard
echo -e "${GREEN}=== Testing Dashboard Endpoints ===${NC}"
test_endpoint "GET" "/dashboard/stats" "" "Get dashboard stats"

echo -e "${GREEN}=== All Tests Completed! ===${NC}"

