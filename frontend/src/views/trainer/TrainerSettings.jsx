import AccountSettings from '../../components/AccountSettings';
import {getStoredAuth} from '../../services/apiClient';

/**
 * Ohjaaja account settings route wrapping the reusable AccountSettings component.
 *
 * @returns TrainerSettings view.
 */
function TrainerSettings() {
  const sessionUser = getStoredAuth()?.user;

  return (
    <AccountSettings
      initialUser={{
        name: sessionUser?.name || 'Mikko Virtanen',
        email: sessionUser?.email || 'ohjaaja@moveit.fi',
        phone: '040 555 0301',
        role: 'Ohjaaja',
        language: 'fi',
        notifications: {
          emailAlerts: true,
          scheduleChanges: true,
        },
      }}
    />
  );
}

export default TrainerSettings;
