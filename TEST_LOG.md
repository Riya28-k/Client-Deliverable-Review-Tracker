# Test Log – Client Deliverable Review Tracker

## Project Information
- **Project:** Client Deliverable Review Tracker
- **Testing Type:** Manual Testing
- **Environment:** Windows, Node.js, Express.js, SQLite (sql.js)

## Test Cases

| Test ID | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| TC01 | Submit a deliverable with a valid GitHub URL | Deliverable should be submitted successfully | Deliverable submitted successfully | PASS |
| TC02 | Submit an invalid URL such as https://www.google.com | System should reject the URL | Invalid GitHub URL rejected | PASS |
| TC03 | Request changes without entering feedback | System should display a validation message | Feedback required message displayed | PASS |
| TC04 | Request changes with feedback | Status should update to Changes Requested and feedback should be saved | Status and feedback displayed correctly | PASS |
| TC05 | Approve a deliverable | Status should update to Approved | Status updated successfully | PASS |
| TC06 | Restart the server and refresh the application | Previously submitted deliverables and review statuses should remain saved | Data remained available after restart | PASS |

## Bug Fix
- Fixed the database persistence workflow so submitted deliverables and review updates remain available after restarting the server.

## Conclusion
All the above manual test cases were executed successfully. The application passed the tested validation, review, approval, and data persistence scenarios.