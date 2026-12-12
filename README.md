# ElevateIQ

ElevateIQ is a full-stack career development project built with React, Express, MongoDB and Mongoose. It helps a signed-in user manage a profile, build and download a resume, take technical skill assessments, track job applications, and review progress on a data-backed dashboard.

The existing React and CSS design system is retained. Account and career data are stored in MongoDB; the server does not provide demo authentication or an in-memory persistence mode.

## Main features

- Register, sign in and sign out with JWT authentication and bcrypt password hashing.
- Complete and edit personal, education, skills and career-interest profile information.
- Create/update one resume per account, preview it live, delete it, and export its preview to PDF.
- Take server-scored MCQs in HTML, CSS, JavaScript, React, Node.js and MongoDB; review saved attempts.
- Generate fresh quiz questions with Gemini, choose 5 or 10 questions, and review explanations after submission.
- Review a rule-based skill improvement plan derived from saved question answers and topic tags.
- Browse searchable official learning documentation and save per-technology learning progress to MongoDB.
- Create, view, edit and delete job applications using the existing statuses: Applied, Interview Scheduled, Offered and Rejected.
- View MongoDB-backed application, resume, assessment, profile completion and recent activity summaries.

## Requirements

- Node.js and npm
- MongoDB Atlas cluster (or a MongoDB server accessible to this project)
- Postman for API demonstrations

## Configure MongoDB and secrets

1. In MongoDB Atlas, create a database user, allow your development IP in Network Access, and copy the application's connection URI.
2. Copy `server/.env.example` to `server/.env`.
3. Set `DATABASE_URL` to the Atlas connection URI. URL-encode special characters in the database password.
4. Set `JWT_SECRET` to a random secret of at least 32 characters. In PowerShell, generate one with:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

5. Set `GEMINI_API_KEY` in `server/.env` and in the deployed backend environment to enable fresh Skill Assessment questions. Keep this key server-side; never add it to the frontend. `GEMINI_MODEL` is optional and defaults to `gemini-3.5-flash-lite`; the server retries temporary provider failures and tries a backup model.

6. Keep `server/.env` private. It is ignored by Git; never paste its values into source files, Postman exports, or screenshots.

The API refuses to start if `DATABASE_URL` or a valid `JWT_SECRET` is missing, or if MongoDB cannot be reached. This prevents requests from silently writing to temporary memory.

## Install and run

In one terminal:

```powershell
cd server
npm install
npm run dev
```

In a second terminal:

```powershell
cd client
npm install
npm run dev
```

Open the Vite URL shown in the client terminal (usually `http://localhost:5173`). Vite proxies `/api` requests to the Express server at `http://localhost:5000`.

## REST API

Protected routes require `Authorization: Bearer <token>` from registration or login.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create an account and return a JWT |
| POST | `/api/auth/login` | Verify credentials and return a JWT |
| GET | `/api/auth/me` | Read the current account profile |
| PUT | `/api/auth/profile` | Update profile and onboarding fields |
| POST | `/api/auth/logout` | Confirm logout; the client clears the stateless JWT |
| GET | `/api/dashboard` | Get current-user MongoDB analytics and recent activity |
| GET | `/api/learning-progress` | Read the authenticated user's six technology statuses and overall completion |
| PUT | `/api/learning-progress/:technology` | Save one owned technology status (`Not Started`, `In Progress`, or `Completed`) |
| GET | `/api/resume` | Read the current user's resume, or `null` if none exists |
| PUT | `/api/resume` | Create or update the current user's resume |
| DELETE | `/api/resume` | Delete the current user's resume |
| GET | `/api/quiz/categories` | List supported assessment topics |
| GET | `/api/quiz` | Read the current user's assessment history |
| GET | `/api/quiz/improvement-plan` | Get topic-level accuracy and rule-based practice suggestions from saved attempts |
| POST | `/api/quiz/generate` | Generate 5 or 10 fresh questions and save the pending attempt in MongoDB; answer keys stay server-side |
| POST | `/api/quiz/submit` | Submit answers by assessment/question ID; server grades, saves and returns explanations |
| GET | `/api/applications` | List the current user's job applications |
| POST | `/api/applications` | Create an application |
| PUT | `/api/applications/:id` | Update an owned application |
| DELETE | `/api/applications/:id` | Delete an owned application |

All user-specific queries are scoped to the authenticated MongoDB user ID. Validation errors return 400, missing/invalid sessions return 401, duplicate email returns 409, and a missing owned record returns 404.

## Data collections

- **Users:** account credentials (bcrypt hash only) and profile/onboarding fields.
- **Resumes:** one resume document per user, linked through `userId`.
- **Assessments:** Gemini-generated question sets, answer keys, explanations, submitted answers, topic tags, scores and completion state, linked through `userId`. Pending assessments are persisted in MongoDB; answer keys are excluded from generation responses and returned only after submission.
- **LearningProgress:** six per-user technology statuses, linked through a unique `userId`; overall progress counts completed technologies.
- **JobApplications:** job details, status and notes, linked through `userId`.

## Postman

Import `postman/ElevateIQ.postman_collection.json` and `postman/ElevateIQ.local.postman_environment.json`. Select the local environment, set `registerName`, `registerEmail` and `registerPassword`, then run the collection from top to bottom. Registration and login save the returned JWT into the `token` environment variable. Requests that modify or remove records should be run only against your development database.

## Syllabus mapping (CA206B)

| Unit / outcome | Demonstration in ElevateIQ |
|---|---|
| Unit 1 / CO1: React Fundamentals | Functional React components, JSX, props, forms, events, lists and conditional UI in the account and career modules. |
| Unit 2 / CO2: React Router and Hooks | BrowserRouter routes, links, protected route components, lazy page loading, useState, useEffect, useContext, useReducer for theme switching, useCallback in auth state, useMemo for quiz chart data, and useRef in the resume preview. |
| Unit 3 / CO3: REST integration using Axios | Central Axios client, JWT request interceptor, and GET/POST/PUT/DELETE calls from React pages. |
| Unit 4 / CO4: Node.js Fundamentals | Express server, route modules, JSON middleware and async/await request handling. |
| Unit 5 / CO5: REST APIs with Express and MongoDB | REST status codes, auth middleware, validation, centralized error handling, Mongoose models and user-scoped CRUD, MongoDB Atlas, and Postman collection. |

## College demonstration flow

1. Register a new account and point out that the password is hashed before it is stored.
2. Complete the profile, refresh the page, and show that the values came back from MongoDB.
3. Save a resume, edit it, preview the result, and download the PDF.
4. Choose a skill category, answer the MCQs, submit them, and view the server-calculated score and history.
5. Open the skill plan to review topic accuracy and its rules, then browse the official documentation cards.
6. Update learning status for a technology and show the percentage reflected on the dashboard.
7. Add, edit, update the status of, and delete a job application.
8. Use Postman to demonstrate the endpoints, bearer token, CRUD methods and unauthorized response.
