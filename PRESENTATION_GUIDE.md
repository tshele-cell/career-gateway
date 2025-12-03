# Career Guidance Platform - Code Explanation & Presentation Guide

This guide is designed to help you explain your project during your presentation. It covers the technical stack, project structure, and key code implementations.

## 1. Project Overview
**Name:** Career Guidance Platform (Client5)
**Purpose:** A multi-role platform connecting Students, Institutes, and Companies. It facilitates career guidance, job postings, and educational opportunities.

## 2. Technology Stack
*   **Frontend Framework:** **React** (with TypeScript) - Used for building the user interface.
*   **Build Tool:** **Vite** - Ensures fast development and optimized production builds.
*   **Styling:** **Tailwind CSS** - Utility-first CSS framework for rapid and responsive design.
*   **Backend/Database:** **Firebase** (Firestore & Auth) - Handles user authentication and real-time database needs.
*   **Routing:** **React Router DOM** - Manages navigation between pages.
*   **Icons:** **Lucide React** - Provides clean, modern icons.
*   **Notifications:** **Sonner** - Displays toast notifications for user feedback.

## 3. Project Structure (`src/`)
The code is organized to separate concerns and improve maintainability:

*   **`components/`**: Contains all the UI building blocks.
    *   `auth/`: Login, Register, Email Verification.
    *   `admin/`, `company/`, `institute/`, `student/`: Specific dashboards and features for each user role.
    *   `LandingPage.tsx`: The main entry page for visitors.
*   **`contexts/`**: Holds global state management.
    *   `AuthContext.tsx`: Manages user login state and user profile data across the app.
*   **`config/`**: Configuration files.
    *   `firebase.ts`: Initializes the connection to your Firebase backend.
*   **`App.tsx`**: The main application component that handles routing and protection logic.

## 4. Key Code Walkthrough

### A. Authentication & Protection (`App.tsx`)
The `App.tsx` file is the backbone of your application's security and navigation.

*   **`ProtectedRoute` Component**:
    *   This is a custom wrapper that checks if a user is logged in (`currentUser`).
    *   It also verifies if the user has the correct **role** (`allowedRoles`) to access a specific page.
    *   *Example:* A student cannot access the Admin dashboard because `allowedRoles` won't include 'student'.

```tsx
// Example from App.tsx
function ProtectedRoute({ children, allowedRoles }) {
  // ... checks loading, currentUser, and userRole ...
  if (userRole && !allowedRoles.includes(userRole)) {
    return <Navigate to="/" />; // Redirects unauthorized access
  }
  return <>{children}</>;
}
```

### B. Role-Based Routing
The app automatically directs users to their specific dashboard upon login.

*   **`DashboardRouter` Component**:
    *   Checks the `userRole` (admin, institute, student, company).
    *   Redirects to the corresponding path (e.g., `/student/dashboard`).

### C. Company Dashboard (`components/company/`)
*   **`CompanyDashboard.tsx`**: Acts as the layout for company users. It includes a sidebar for navigation and renders sub-pages like `CompanyHome`, `PostJobs`, and `ViewApplicants`.
*   **Dynamic Content**: It uses `useAuth` to get the current company's data and display it (e.g., Company Name).

## 5. How It Works (Flow)
1.  **User Visits Site**: Lands on `LandingPage`.
2.  **Login/Register**: Uses `AuthContext` to authenticate with Firebase.
3.  **Role Check**: Once logged in, the app retrieves the user's profile from Firestore to determine their role.
4.  **Redirection**: `DashboardRouter` sends them to their specific dashboard.
5.  **Usage**: Users interact with their specific features (e.g., a Company posts a job, which is saved to Firebase).

## 6. Running the Project
To show the project running:
1.  Open the terminal.
2.  Run `npm run dev`.
3.  Open the local URL (usually `http://localhost:300`) in the browser.

---
**Presentation Tip:** Start by showing the **Landing Page**, then demonstrate a **Login** flow (e.g., as a Company), and finally show the **Dashboard** features. Mention how **Firebase** handles the data in real-time.

### D. Admin Access
*   **Note:** Admin accounts are not created via the public registration form for security reasons.
*   **How to create an Admin:**
    1.  Register a new user (or use an existing one).
    2.  Go to the **Firebase Console** -> **Firestore Database**.
    3.  Find the user in the `users` collection.
    4.  Change the `role` field to `'admin'`.
    5.  Log out and log back in to access the Admin Dashboard.

