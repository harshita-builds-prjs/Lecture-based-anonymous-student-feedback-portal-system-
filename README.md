# Feedback Portal

This is a React + TypeScript + Vite project that uses Supabase for its backend database and authentication.

## Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed on your computer.

## Setup Instructions

1. **Unzip the project** and open the folder in your terminal or code editor (like VS Code).
2. **Verify Environment Variables:** Ensure that the `.env` file is present in the root of the project. This file contains the connection strings to the cloud-hosted Supabase database.
3. **Install Dependencies:** Run the following command to install all required packages:
   ```bash
   npm install
   ```
4. **Start the Development Server:** Run the following command to start the app:
   ```bash
   npm run dev
   ```
5. **Open the App:** Open your browser and go to the link provided in the terminal (usually `http://localhost:5173`).

## Notes on the Database (Supabase)

This project uses Supabase as a cloud-hosted backend. The database is **not** stored locally on the PC. As long as the `.env` file is present in the project folder and the PC has an internet connection, the application will connect to the live cloud database automatically. No local database setup is required.
