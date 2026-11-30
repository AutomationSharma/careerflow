# 6. Verify Real-User Workflows

Test with at least two different accounts.

## 6.1 Signup

1. Open `/auth/signup`.
2. Enter a real full name.
3. Enter a real email address.
4. Enter a password with at least eight characters, one letter, and one number.
5. Submit the form.

Expected result:

- Supabase sends or prepares a confirmation email.
- The app redirects to `/auth/check-email`.
- A `profiles` row is created after auth confirmation.

## 6.2 Confirm email

1. Open the confirmation email.
2. Follow the callback link.
3. Confirm the app redirects to `/dashboard`.

## 6.3 Login

1. Open `/auth/login`.
2. Sign in with the confirmed account.
3. Confirm `/dashboard` loads.

Test an invalid password and confirm it does not expose a session.

## 6.4 Profile

1. Open `/dashboard/settings`.
2. Change full name, headline, and location.
3. Save.
4. Refresh the page.

Expected result:

- New values remain saved.
- `/dashboard` and the sidebar show the updated name.

## 6.5 Create an application

1. Open `/dashboard/applications`.
2. Select **Add application**.
3. Enter:
   - Company name
   - Job title
   - Application date
   - Status
   - Optional location and salary
4. Save.

Expected result:

- The application appears in the active list.
- The dashboard application total increases.
- The status-history table receives the initial status.

## 6.6 Update status

1. Change an application's status.
2. Select **Update**.
3. Refresh the page.

Expected result:

- Status remains changed.
- A new status-history row is added.

## 6.7 Archive and delete

1. Archive an application.
2. Open **Archived**.
3. Confirm the application appears there.
4. Delete it.

Expected result:

- Archive removes it from active dashboard totals.
- Delete removes it after confirmation flow is implemented.
- Status history cascades for deleted applications.

## 6.8 Cross-account isolation test

1. Sign in with Account A.
2. Create an application.
3. Copy its application ID.
4. Sign out.
5. Sign in with Account B.
6. Try to request or update the Account A application ID.

Expected result:

- Account B cannot read or modify the application.
- Account B dashboard totals remain separate.

Repeat this test for:

- Profile
- Companies
- Status history
- Interviews
- Calendar events
- Tasks
- Resumes
- Notes

## 6.9 Password reset

1. Open `/auth/forgot-password`.
2. Enter the test email.
3. Follow the reset link.
4. Set a new password.
5. Log in with the new password.

