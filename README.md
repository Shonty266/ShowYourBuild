# ShowYourBuild

MERN Stack project with Vite, React, Express, MongoDB, and Clerk Authentication.

## Setup

1.  **Install Dependencies:**
    ```bash
    npm install
    cd client && npm install
    cd ../server && npm install
    ```

2.  **Environment Variables:**

    -   **Server:**
        Rename `server/.env.example` (if exists) or check `server/.env`.
        Ensure `MONGO_URI` is set.
        Add `CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` if you plan to verify tokens on the backend.

    -   **Client:**
        Rename `client/.env.example` to `client/.env.local`.
        Add your Clerk Publishable Key:
        ```
        VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
        ```

3.  **Run the App:**
    From the root directory:
    ```bash
    npm run dev
    ```
    This will start both the backend (port 5000) and frontend (port 5173).

## Structure

-   `client/`: React frontend (Vite + SWC)
-   `server/`: Express backend
    -   `config/`: Database connection
    -   `models/`: Mongoose models
    -   `routes/`: API routes
    -   `controllers/`: Route logic
