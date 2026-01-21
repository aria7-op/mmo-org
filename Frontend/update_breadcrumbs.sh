#!/bin/bash

# List of files to update with their breadcrumb mappings
declare -A breadcrumbs=(
  ["src/pages/Blog3Column.jsx"]="blog 3 column:breadcrumb.blog3Column"
  ["src/pages/Blog2Column.jsx"]="blog 2 column:breadcrumb.blog2Column"
  ["src/pages/CauseDetails.jsx"]="cause-details:breadcrumb.causeDetails"
  ["src/pages/Shop.jsx"]="shop page:breadcrumb.shop"
  ["src/pages/TermsOfUse.jsx"]="terms-of-use:breadcrumb.termsOfUse"
  ["src/pages/EventSidebar.jsx"]="event-sidebar:breadcrumb.eventSidebar"
  ["src/pages/ProgramDetail.jsx"]="program:breadcrumb.program"
  ["src/pages/ProjectDetail.jsx"]="project:breadcrumb.project"
  ["src/pages/BlogDetails.jsx"]="blog-details:breadcrumb.blogDetails"
  ["src/pages/NewsEventDetails.jsx"]="news:breadcrumb.news"
  ["src/pages/EventDetails.jsx"]="event-details:breadcrumb.eventDetails"
  ["src/pages/Gallery3Column.jsx"]="gallery 03 column:breadcrumb.gallery3Column"
  ["src/pages/Cause3Column.jsx"]="cause 3 column:breadcrumb.cause3Column"
  ["src/pages/Cause2Column.jsx"]="causes 2 column:breadcrumb.cause2Column"
  ["src/pages/NewsDetails.jsx"]="news:breadcrumb.news"
  ["src/pages/Gallery4Column.jsx"]="gallery 04 column:breadcrumb.gallery4Column"
  ["src/pages/CompetencyDetail.jsx"]="competency:breadcrumb.competency"
  ["src/pages/CheckOut.jsx"]="check-out:breadcrumb.checkout"
  ["src/pages/SearchResults.jsx"]="search:breadcrumb.search"
  ["src/pages/About.jsx"]="About:breadcrumb.about"
  ["src/pages/ComplaintsFeedback.jsx"]="complaints:breadcrumb.complaints"
  ["src/pages/NotFound.jsx"]="404:breadcrumb.notFound"
  ["src/pages/SuccessStoryDetails.jsx"]="success-stories:breadcrumb.successStories"
  ["src/pages/Cart.jsx"]="cart:breadcrumb.cart"
  ["src/pages/Volunteers.jsx"]="volunteers:breadcrumb.volunteers"
  ["src/pages/VolunteerPage.jsx"]="volunteer:breadcrumb.volunteer"
  ["src/pages/CauseList.jsx"]="cause-list:breadcrumb.causeList"
  ["src/pages/ProductDetails.jsx"]="product-details:breadcrumb.productDetails"
  ["src/pages/GalleryFull.jsx"]="gallery:breadcrumb.gallery"
  ["src/pages/Account.jsx"]="account:breadcrumb.account"
)

count=0
for file in "${!breadcrumbs[@]}"; do
  if [ -f "$file" ]; then
    mapping="${breadcrumbs[$file]}"
    breadcrumb_val="${mapping%:*}"
    translation_key="${mapping#*:}"
    
    echo "Processing: $file (breadcrumb: '$breadcrumb_val' -> '$translation_key')"
    
    # Check if already translated
    if ! grep -q "breadcrumb={t(" "$file"; then
      sed -i "s/breadcrumb=\"${breadcrumb_val}\"/breadcrumb={t('${translation_key}', '${breadcrumb_val}')}/g" "$file"
      ((count++))
    fi
  fi
done

echo "Updated $count files"
