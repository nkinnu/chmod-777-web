import AccountSettings from '../../components/AccountSettings';
import {getStoredAuth} from '../../services/apiClient';

/**
 * Admin account settings route wrapping the reusable AccountSettings component.
 * Pre-fills from authenticated /api/v1/auth/login session when available.
 *
 * @returns AdminSettings view.
 */
function AdminSettings() {
  const sessionUser = getStoredAuth()?.user;

  return (
    <AccountSettings
      initialUser={{
        name: sessionUser?.name || 'Laura Mäkinen',
        email: sessionUser?.email || 'laura.makinen@moveit.fi',
        phone: '040 555 0101',
        role: sessionUser?.role === 'admin' ? 'Admin' : 'Admin',
        language: 'fi',
        notifications: {
          emailAlerts: true,
          scheduleChanges: true,
        },
      }}
    />
  );
}

export default AdminSettings;
