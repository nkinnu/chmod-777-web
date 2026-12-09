import {useState} from 'react';
import {useOutletContext} from 'react-router';
import Button from '../../components/Button';
import {
  createUserInBackend,
  deleteUserInBackend,
  getLocationName,
  updateUserInBackend,
} from '../../services/adminService';

const ROLES = ['Admin', 'Frontdesk', 'Ohjaaja'];
const SHIFT_STATES = ['Paikalla', 'Vuorossa', 'Vapaalla'];

/**
 * Admin view for managing staff members, roles (Admin/Frontdesk/Ohjaaja), and location assignments.
 *
 * @returns AdminStaff view.
 */
function AdminStaff() {
  const {adminState, updateAdminState} = useOutletContext();
  const [roleFilter, setRoleFilter] = useState('all');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Frontdesk');
  const [locationSlug, setLocationSlug] = useState('helsinki');

  const filteredStaff = (adminState.staff || []).filter((member) =>
    roleFilter === 'all' ? true : member.role === roleFilter
  );

  const handleAddStaff = async (event) => {
    event.preventDefault();
    if (!name.trim() || !email.trim()) {
      return;
    }

    const resolvedSlug = role === 'Admin' ? 'all' : locationSlug;
    const locObj = (adminState.locations || []).find(
      (l) => l.slug === resolvedSlug
    );
    const apiRes = await createUserInBackend({
      name: name.trim(),
      email: email.trim(),
      role,
      homeLocationId: resolvedSlug === 'all' ? null : locObj?.id || null,
      shiftStatus: 'Paikalla',
    });

    const newStaff = {
      id: apiRes.ok && apiRes.data?.id ? apiRes.data.id : Date.now(),
      name: name.trim(),
      email: email.trim(),
      role,
      locationSlug: resolvedSlug,
      shiftStatus: 'Paikalla',
    };

    updateAdminState((prev) => ({
      ...prev,
      staff: [...(prev.staff || []), newStaff],
    }));

    setName('');
    setEmail('');
  };

  const handleUpdateStaffField = async (id, field, value) => {
    if (field === 'role') {
      await updateUserInBackend(id, {role: value});
    } else if (field === 'shiftStatus') {
      await updateUserInBackend(id, {shiftStatus: value});
    } else if (field === 'locationSlug') {
      const locObj = (adminState.locations || []).find((l) => l.slug === value);
      await updateUserInBackend(id, {
        homeLocationId: value === 'all' ? null : locObj?.id || null,
      });
    }

    updateAdminState((prev) => ({
      ...prev,
      staff: (prev.staff || []).map((member) =>
        member.id === id ? {...member, [field]: value} : member
      ),
    }));
  };

  const handleRemoveStaff = async (id) => {
    await deleteUserInBackend(id);
    updateAdminState((prev) => ({
      ...prev,
      staff: (prev.staff || []).filter((member) => member.id !== id),
    }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-dark">
          Tiimi / Henkilöstöhallinta
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Hallinnoi työntekijöiden käyttöoikeustasoja (Admin, Frontdesk,
          Ohjaaja) ja kotitoimipaikkoja.
        </p>
      </div>

      <form
        onSubmit={handleAddStaff}
        className="rounded-xl border border-black/5 bg-white p-6 shadow-sm"
      >
        <h2 className="mb-4 text-lg font-bold text-dark">
          Lisää uusi työntekijä
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            placeholder="Nimi"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="rounded-md border border-gray-300 p-2.5 text-sm"
          />
          <input
            type="email"
            placeholder="etunimi.sukunimi@moveit.fi"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="rounded-md border border-gray-300 p-2.5 text-sm"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="rounded-md border border-gray-300 bg-white py-2.5 pl-2.5 pr-9 text-sm"
          >
            {ROLES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <select
            value={role === 'Admin' ? 'all' : locationSlug}
            disabled={role === 'Admin'}
            onChange={(e) => setLocationSlug(e.target.value)}
            className="rounded-md border border-gray-300 bg-white py-2.5 pl-2.5 pr-9 text-sm disabled:bg-gray-100"
          >
            {role === 'Admin' && (
              <option value="all">Kaikki toimipaikat</option>
            )}
            {adminState.locations.map((loc) => (
              <option key={loc.slug} value={loc.slug}>
                {loc.name}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-4">
          <Button type="submit">Lisää henkilöstöön</Button>
        </div>
      </form>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setRoleFilter('all')}
          className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-sm font-semibold ${
            roleFilter === 'all'
              ? 'bg-dark text-primary'
              : 'border border-black/10 bg-white text-dark'
          }`}
        >
          Kaikki ({adminState.staff.length})
        </button>
        {ROLES.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRoleFilter(r)}
            className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-sm font-semibold ${
              roleFilter === r
                ? 'bg-dark text-primary'
                : 'border border-black/10 bg-white text-dark'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-black/5 bg-white shadow-sm">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
              <th className="p-4 font-semibold">Työntekijä</th>
              <th className="p-4 font-semibold">Rooli</th>
              <th className="p-4 font-semibold">Toimipaikka</th>
              <th className="p-4 font-semibold">Vuorotila</th>
              <th className="p-4 text-right font-semibold">Toiminto</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredStaff.map((member) => (
              <tr key={member.id} className="hover:bg-background/50">
                <td className="p-4">
                  <p className="font-bold text-dark">{member.name}</p>
                  <p className="text-xs text-gray-500">{member.email}</p>
                </td>
                <td className="p-4">
                  <select
                    aria-label={`Rooli: ${member.name}`}
                    value={member.role}
                    onChange={(e) =>
                      handleUpdateStaffField(member.id, 'role', e.target.value)
                    }
                    className="rounded-md border border-gray-300 bg-white py-1 pl-2.5 pr-8 text-xs font-semibold"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="p-4">
                  <select
                    aria-label={`Toimipaikka: ${member.name}`}
                    value={member.locationSlug}
                    onChange={(e) =>
                      handleUpdateStaffField(
                        member.id,
                        'locationSlug',
                        e.target.value
                      )
                    }
                    className="rounded-md border border-gray-300 bg-white py-1 pl-2.5 pr-8 text-xs"
                  >
                    <option value="all">Kaikki toimipaikat</option>
                    {adminState.locations.map((loc) => (
                      <option key={loc.slug} value={loc.slug}>
                        {getLocationName(loc.slug, adminState.locations)}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="p-4">
                  <select
                    aria-label={`Vuorotila: ${member.name}`}
                    value={member.shiftStatus}
                    onChange={(e) =>
                      handleUpdateStaffField(
                        member.id,
                        'shiftStatus',
                        e.target.value
                      )
                    }
                    className="rounded-md border border-gray-300 bg-white py-1 pl-2.5 pr-8 text-xs"
                  >
                    {SHIFT_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="p-4 text-right">
                  <Button
                    variant="light"
                    onClick={() => handleRemoveStaff(member.id)}
                    className="border border-gray-300 text-xs!"
                  >
                    Poista
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminStaff;
