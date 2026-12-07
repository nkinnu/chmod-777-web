import AccountSettings from '../../components/AccountSettings';

/**
 * Admin account settings route wrapping the reusable AccountSettings component.
 *
 * @returns AdminSettings view.
 */
function AdminSettings() {
  return (
    <AccountSettings
      initialUser={{
        name: 'Laura Mäkinen',
        email: 'laura.makinen@moveit.fi',
        phone: '040 555 0101',
        role: 'Admin',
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
