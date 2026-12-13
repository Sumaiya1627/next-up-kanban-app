Build Sign Up and Login Authentication for Kanban App Using Supabase

Act as a senior React, TypeScript, and Supabase developer.

I want to implement a complete authentication system for my Kanban application.

IMPORTANT: Build authentication first. Do not implement Kanban task database integration yet.

1. Technology Stack

- React
- Vite
- TypeScript
- Tailwind CSS
- Supabase Authentication
- Supabase PostgreSQL

2. Authentication UI

Create a professional, modern SaaS-style authentication interface.

Create two pages:

Sign Up Page

Fields:

- Full Name
- Email Address
- Password
- Confirm Password

Features:

- Form validation.
- Password visibility toggle.
- Password confirmation validation.
- Loading state.
- Success and error messages.
- Link to Login page.

Login Page

Fields:

- Email Address
- Password

Features:

- Email validation.
- Password visibility toggle.
- Remember me option.
- Forgot password link.
- Loading state.
- Error handling.
- Link to Sign Up page.

3. Supabase Integration

Install:
npm install @supabase/supabase-js

Create a reusable Supabase client.

Use environment variables:
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY

Never expose secret or service_role keys.

4. Sign Up Functionality

Use Supabase Auth signUp().

Requirements:

- Register users using email and password.
- Save full_name in user metadata.
- Handle existing email errors.
- Handle weak passwords.
- Create user profiles using the existing database trigger.
- Handle email confirmation properly.

Do not store passwords in the profiles table.

5. Login Functionality

Use Supabase Auth signInWithPassword().

Requirements:

- Authenticate registered users.
- Handle invalid credentials.
- Maintain user sessions.
- Redirect authenticated users to the Kanban dashboard.
- Prevent unauthenticated users from accessing protected routes.

6. Forgot Password

Implement password recovery using Supabase resetPasswordForEmail().

Create a password reset page and handle the recovery flow securely.

7. Authentication State

Implement a reusable AuthContext or equivalent authentication provider.

Use:

- getSession()
- onAuthStateChange()
- signOut()

Requirements:

- Maintain authentication state.
- Restore the session after refreshing.
- Display loading while checking authentication.
- Redirect users appropriately.
- Prevent redirect loops.

8. User Profile

Fetch the authenticated user's profile from public.profiles.

Display:

- Full name.
- Email.
- User avatar or initials.

Add a logout option.

9. Security

- Protect dashboard routes.
- Never store passwords manually.
- Never use service_role keys in frontend code.
- Handle Supabase authentication errors.
- Respect database Row Level Security policies.
- Do not expose other users' profiles.

10. UI/UX

Create a polished responsive design.

Include:

- Modern SaaS branding.
- Professional typography.
- Clean form layout.
- Attractive buttons.
- Input validation messages.
- Responsive mobile layout.
- Consistent styling with the Kanban dashboard.

11. Testing

Test the complete authentication flow:

1. Register a new user.
2. Verify the account.
3. Log in.
4. Refresh the browser.
5. Verify the session persists.
6. Open the dashboard.
7. Log out.
8. Try opening the dashboard after logout.
9. Test invalid credentials.
10. Test password recovery.

12. Final Verification

Run npm run build.

Fix all errors.

Inspect the existing project before making changes. Reuse the existing components and architecture where possible.

Do not break the existing Kanban application.

At the end, explain all created and modified files and provide instructions for testing authentication.