// MongoDB script to delete all VIEW audit logs
// Run this in MongoDB shell or MongoDB Compass

// Connect to your database first, then run:
db.auditlogs.deleteMany({ action: "VIEW" })

// Or to see count first:
// db.auditlogs.countDocuments({ action: "VIEW" })

// To see what will be deleted:
// db.auditlogs.find({ action: "VIEW" }).limit(5)

