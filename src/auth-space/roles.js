export const USER_ROLES = Object.freeze({
  STUDENT: 'student',
  LECTURER: 'lecturer',
});

/**
 * Clerk public metadata is the client-side source of truth for navigation.
 * Legacy ROLE_* values are accepted so existing accounts can be migrated
 * without accidentally exposing the wrong navigation tree.
 */
export function normalizeUserRole(role) {
  if (typeof role !== 'string') return null;

  const normalizedRole = role.trim().toLowerCase().replace(/^role_/, '');

  return Object.values(USER_ROLES).includes(normalizedRole)
    ? normalizedRole
    : null;
}
