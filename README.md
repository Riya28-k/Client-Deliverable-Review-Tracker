# Client Deliverable Review Tracker

A web-based application that allows users to submit GitHub project deliverables and enables reviewers to approve submissions or request changes with feedback.

## Features

- Submit deliverables with a title, GitHub repository URL and description.
- Validate GitHub repository URLs.
- View all submitted deliverables.
- Approve submitted deliverables.
- Request changes with mandatory reviewer feedback.
- Track deliverable review status.
- Store deliverables and review information in an SQLite database.
- Retain data after server restart.
- Responsive and professional dashboard interface.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Node.js
- Express.js
- SQLite (sql.js)

## Project Structure

```text
Client-Deliverable-Review-Tracker/
│
├── database/
│   └── tracker.db
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── server.js
├── package.json
├── package-lock.json
└── README.md
```

## Installation and Setup

1. Clone the repository:

```bash
git clone https://github.com/Riya28-k/Client-Deliverable-Review-Tracker.git
```

2. Open the project folder:

```bash
cd Client-Deliverable-Review-Tracker
```

3. Install dependencies:

```bash
npm install
```

4. Start the application:

```bash
npm run dev
```

5. Open the application in your browser:

```text
http://localhost:3000
```

## Application Workflow

1. Enter the deliverable title, GitHub repository URL and description.
2. Submit the deliverable.
3. View the submitted deliverable in the review section.
4. Approve the deliverable or request changes.
5. Provide feedback when requesting changes.
6. View the updated review status.

## Testing

The application was tested for:

- Invalid GitHub URL rejection.
- Successful deliverable submission.
- Mandatory feedback when requesting changes.
- Successful approval and status updates.
- Database persistence after server restart.
- Correct display of deliverables after page refresh.

## Author

Developed as a Client Deliverable Review Tracker project.