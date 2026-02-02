// Admin utilities

const ADMIN_KEY = 'velvet-super-admin';

// Check if user is super admin
export function isSuperAdmin(): boolean {
  if (typeof window === 'undefined') return false;
  
  try {
    return localStorage.getItem(ADMIN_KEY) === 'true';
  } catch (error) {
    return false;
  }
}

// Set super admin mode
export function setSuperAdmin(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  
  try {
    if (enabled) {
      localStorage.setItem(ADMIN_KEY, 'true');
    } else {
      localStorage.removeItem(ADMIN_KEY);
    }
  } catch (error) {
    console.error('Error setting admin mode:', error);
  }
}

// Toggle super admin (for easy access)
export function toggleSuperAdmin(): boolean {
  const current = isSuperAdmin();
  setSuperAdmin(!current);
  return !current;
}
