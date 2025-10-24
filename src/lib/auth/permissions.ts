export enum UserRole {
  ADMIN = 'ADMIN',
  EDITOR = 'EDITOR',
  VIEWER = 'VIEWER',
}

export enum Permission {
  // Project permissions
  CREATE_PROJECT = 'CREATE_PROJECT',
  VIEW_PROJECT = 'VIEW_PROJECT',
  EDIT_PROJECT = 'EDIT_PROJECT',
  DELETE_PROJECT = 'DELETE_PROJECT',

  // Video permissions
  CREATE_VIDEO = 'CREATE_VIDEO',
  VIEW_VIDEO = 'VIEW_VIDEO',
  EDIT_VIDEO = 'EDIT_VIDEO',
  DELETE_VIDEO = 'DELETE_VIDEO',
  PUBLISH_VIDEO = 'PUBLISH_VIDEO',

  // User management
  MANAGE_USERS = 'MANAGE_USERS',
  VIEW_USERS = 'VIEW_USERS',

  // System settings
  MANAGE_SETTINGS = 'MANAGE_SETTINGS',
  VIEW_ANALYTICS = 'VIEW_ANALYTICS',

  // Social media
  SCHEDULE_POST = 'SCHEDULE_POST',
  MANAGE_SOCIAL_ACCOUNTS = 'MANAGE_SOCIAL_ACCOUNTS',
}

const rolePermissions: Record<UserRole, Permission[]> = {
  [UserRole.ADMIN]: [
    // All permissions
    Permission.CREATE_PROJECT,
    Permission.VIEW_PROJECT,
    Permission.EDIT_PROJECT,
    Permission.DELETE_PROJECT,
    Permission.CREATE_VIDEO,
    Permission.VIEW_VIDEO,
    Permission.EDIT_VIDEO,
    Permission.DELETE_VIDEO,
    Permission.PUBLISH_VIDEO,
    Permission.MANAGE_USERS,
    Permission.VIEW_USERS,
    Permission.MANAGE_SETTINGS,
    Permission.VIEW_ANALYTICS,
    Permission.SCHEDULE_POST,
    Permission.MANAGE_SOCIAL_ACCOUNTS,
  ],
  [UserRole.EDITOR]: [
    // Project permissions
    Permission.CREATE_PROJECT,
    Permission.VIEW_PROJECT,
    Permission.EDIT_PROJECT,
    // Video permissions
    Permission.CREATE_VIDEO,
    Permission.VIEW_VIDEO,
    Permission.EDIT_VIDEO,
    Permission.PUBLISH_VIDEO,
    // Limited analytics
    Permission.VIEW_ANALYTICS,
    // Social media
    Permission.SCHEDULE_POST,
  ],
  [UserRole.VIEWER]: [
    // Read-only access
    Permission.VIEW_PROJECT,
    Permission.VIEW_VIDEO,
  ],
}

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return rolePermissions[role]?.includes(permission) ?? false
}

export function hasAnyPermission(role: UserRole, permissions: Permission[]): boolean {
  return permissions.some(permission => hasPermission(role, permission))
}

export function hasAllPermissions(role: UserRole, permissions: Permission[]): boolean {
  return permissions.every(permission => hasPermission(role, permission))
}

export function checkPermission(role: UserRole | undefined, permission: Permission): void {
  if (!role || !hasPermission(role as UserRole, permission)) {
    throw new Error(`Insufficient permissions: ${permission} required`)
  }
}
