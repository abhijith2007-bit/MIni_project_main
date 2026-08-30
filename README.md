# CGPA Calculator Public Web Version

This version uses a real SQLite database instead of JSON file storage and hashes passwords before saving them.

## Run locally

```bash
npm install
npm start
```

Then open:

- http://localhost:3000/
- http://localhost:3000/html/login.html
- http://localhost:3000/html/registration.html

## Database

The app uses SQLite with a file named `cgpa.db` in the project root.

## API endpoints

- POST /api/register
- POST /api/login
- POST /api/results
- GET /api/results/:studentName

## Deploy to the public web

This app is ready to be deployed to Render, Railway, or any Node.js hosting provider.

- Set the start command to: `npm start`
- Keep the database file persistent on the host if available
- For a production public site, use PostgreSQL or a managed cloud database if you want more scale

## Notes

Passwords are hashed before storage and the app stores real user and GPA data in SQLite instead of local browser storage only.
