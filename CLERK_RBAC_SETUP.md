# Clerk role-based access setup

The mobile app reads the signed-in user's role from Clerk
`publicMetadata.role`. Supported values are:

```json
{ "role": "student" }
```

```json
{ "role": "lecturer" }
```

## Configure an account

1. Open the Clerk Dashboard.
2. Open **Users** and select the user.
3. Find **User metadata** and edit **Public metadata**.
4. Save one of the role objects shown above.
5. Have the user sign out and sign in again if the previous session is still
   showing the old role.

New self-service sign-ups are not allowed to choose a trusted role in the
mobile client. Assign `student` from an administrator-controlled backend,
Clerk webhook, or the Clerk Dashboard. Lecturer roles must only be assigned
by an administrator.

## Optional session claim for backend authorization

In Clerk Dashboard, open **Sessions** and customize the session token with:

```json
{
  "metadata": "{{user.public_metadata}}"
}
```

The backend must validate the Clerk JWT and independently reject requests to
lecturer endpoints unless `metadata.role` is `lecturer`. The navigation split
in the Android app improves isolation and user experience, but it is not the
server-side security boundary.
