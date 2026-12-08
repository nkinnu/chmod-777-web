import AccountSettings from '../../components/AccountSettings';
import {getStoredAuth} from '../../services/apiClient';

/**
 * Frontdesk account settings route wrapping the reusable AccountSettings component.
 *
 * @returns FrontdeskSettings view.
 */
function FrontdeskSettings() {
  const sessionUser = getStoredAuth()?.user;

  return (
    <AccountSettings
      initialUser={{
        name: sessionUser?.name || 'Jenni Räsänen',
        email: sessionUser?.email || 'jenni.rasanen@moveit.fi',
        phone: '040 555 0202',
        role: 'Frontdesk',
        language: 'fi',
        notifications: {
          emailAlerts: true,
          scheduleChanges: true,
        },
      }}
    />
  );
}

export default FrontdeskSettings;
