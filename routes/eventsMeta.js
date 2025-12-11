const express = require('express');
const router = express.Router();

// Route to generate dynamic meta tags for events
router.get('/events-meta/:eventId', async (req, res) => {
  try {
    const { eventId } = req.params;
    
    // Fetch event data from your database
    // This is a simplified example - adjust based on your actual data structure
    const event = await getEventById(eventId); // You'll need to implement this
    
    if (!event) {
      return res.status(404).send('Event not found');
    }
    
    // Generate HTML with dynamic meta tags
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${event.title} - National Museum of Afghanistan</title>
    
    <!-- Open Graph Meta Tags -->
    <meta property="og:title" content="${event.title}" />
    <meta property="og:description" content="${event.description.substring(0, 160)}..." />
    <meta property="og:type" content="article" />
    <meta property="og:url" content="https://sms.ariadelta.af/events" />
    <meta property="og:image" content="${event.image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    
    <!-- Twitter Card Meta Tags -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${event.title}" />
    <meta name="twitter:description" content="${event.description.substring(0, 160)}..." />
    <meta name="twitter:image" content="${event.image}" />
    
    <!-- Redirect to main events page -->
    <script>
        window.location.href = 'https://sms.ariadelta.af/events';
    </script>
</head>
<body>
    <p>Redirecting to events page...</p>
</body>
</html>`;
    
    res.send(html);
  } catch (error) {
    console.error('Error generating meta tags:', error);
    res.status(500).send('Internal server error');
  }
});

module.exports = router;