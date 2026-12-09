import {useState} from 'react';
import {useOutletContext, useSearchParams} from 'react-router';
import Button from '../../components/Button';
import {
  createUserInBackend,
  deleteUserInBackend,
  getLocationName,
  updateUserInBackend,
} from '../../services/adminService';

/**
 * Admin view for managing gym members and their membership plans across locations.
 *
 * @returns AdminMembers view.
 */
function AdminMembers() {
  const {adminState, updateAdminState} = useOutletContext();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [showForm, setShowForm] = useState(
    () => searchParams.get('action') === 'new'
  );

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [membershipPlan, setMembershipPlan] = useState('Plus');
  const [locationSlug, setLocationSlug] = useState('helsinki');

  const filteredMembers = (adminState.members || []).filter((member) => {
    const matchesLocation =
      locationFilter === 'all' || member.locationSlug === locationFilter;
    const lower = query.trim().toLowerCase();
    const matchesQuery =
      !lower ||
      member.name.toLowerCase().includes(lower) ||
      member.email.toLowerCase().includes(lower);
    return matchesLocation && matchesQuery;
  });

  const handleAddMember = async (event) => {
    event.preventDefault();
    if (!name.trim() || !email.trim()) {
      return;
    }

    const locObj = (adminState.locations || []).find(
      (l) => l.slug === locationSlug
    );
    const apiRes = await createUserInBackend({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      role: 'customer',
      homeLocationId: locObj?.id || null,
      membershipPlan,
      status: 'Aktiivinen',
    });

    const newMember = {
      id: apiRes.ok && apiRes.data?.id ? apiRes.data.id : Date.now(),
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || '—',
      membershipPlan,
      locationSlug,
      status: 'Aktiivinen',
      joinedAt: new Date().toISOString().slice(0, 10),
    };

    updateAdminState((prev) => ({
      ...prev,
      members: [newMember, ...(prev.members || [])],
    }));

    setName('');
    setEmail('');
    setPhone('');
    setShowForm(false);
  };

  const handleToggleStatus = async (id) => {
    const current = (adminState.members || []).find((m) => m.id === id);
    const nextStatus =
      current?.status === 'Aktiivinen' ? 'Tauolla' : 'Aktiivinen';
    await updateUserInBackend(id, {membershipStatus: nextStatus});

    updateAdminState((prev) => ({
      ...prev,
      members: (prev.members || []).map((member) =>
        member.id === id ? {...member, status: nextStatus} : member
      ),
    }));
  };

  const handleRemoveMember = async (id) => {
    await deleteUserInBackend(id);
    updateAdminState((prev) => ({
      ...prev,
      members: (prev.members || []).filter((member) => member.id !== id),
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark">Jäsenet</h1>
          <p className="mt-1 text-sm text-gray-600">
            Hae jäseniä, lisää uusia asiakkaita ja hallinnoi jäsenyyksien tilaa.
          </p>
        </div>

        <Button onClick={() => setShowForm((prev) => !prev)}>
          {showForm ? 'Sulje lomake' : '+ Uusi jäsen'}
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleAddMember}
          className="rounded-xl border border-black/5 bg-white p-6 shadow-sm"
        >
          <h2 className="mb-4 text-lg font-bold text-dark">Lisää uusi jäsen</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <input
              type="text"
              placeholder="Koko nimi"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="rounded-md border border-gray-300 p-2.5 text-sm"
            />
            <input
              type="email"
              placeholder="Sähköposti"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="rounded-md border border-gray-300 p-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Puhelinnumero"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="rounded-md border border-gray-300 p-2.5 text-sm"
            />
            <select
              value={membershipPlan}
              onChange={(e) => setMembershipPlan(e.target.value)}
              className="rounded-md border border-gray-300 bg-white py-2.5 pl-2.5 pr-9 text-sm"
            >
              <option value="Perus">Perus-jäsenyys</option>
              <option value="Plus">Plus-jäsenyys</option>
              <option value="VIP">VIP-jäsenyys</option>
            </select>
            <select
              value={locationSlug}
              onChange={(e) => setLocationSlug(e.target.value)}
              className="rounded-md border border-gray-300 bg-white py-2.5 pl-2.5 pr-9 text-sm"
            >
              {adminState.locations.map((loc) => (
                <option key={loc.slug} value={loc.slug}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>
          <div className="mt-4">
            <Button type="submit">Tallenna jäsen</Button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-3 rounded-xl border border-black/5 bg-white p-4 shadow-sm">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Hae nimellä tai sähköpostilla..."
          className="min-w-60 flex-1 rounded-md border border-gray-300 p-2.5 text-sm"
        />
        <select
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="rounded-md border border-gray-300 bg-white py-2.5 pl-2.5 pr-9 text-sm"
        >
          <option value="all">Kaikki toimipaikat</option>
          {adminState.locations.map((loc) => (
            <option key={loc.slug} value={loc.slug}>
              {loc.name}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-black/5 bg-white shadow-sm">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
              <th className="p-4 font-semibold">Jäsen</th>
              <th className="p-4 font-semibold">Jäsenyys</th>
              <th className="p-4 font-semibold">Kotitoimipaikka</th>
              <th className="p-4 font-semibold">Tila</th>
              <th className="p-4 text-right font-semibold">Toiminnot</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredMembers.map((member) => (
              <tr key={member.id} className="hover:bg-background/50">
                <td className="p-4">
                  <p className="font-bold text-dark">{member.name}</p>
                  <p className="text-xs text-gray-500">
                    {member.email} · {member.phone}
                  </p>
                </td>
                <td className="p-4">
                  <span className="rounded-full bg-dark px-2.5 py-0.5 text-xs font-semibold text-primary">
                    {member.membershipPlan}
                  </span>
                </td>
                <td className="p-4 text-gray-700">
                  {getLocationName(member.locationSlug, adminState.locations)}
                </td>
                <td className="p-4">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      member.status === 'Aktiivinen'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {member.status}
                  </span>
                </td>
                <td className="space-x-2 p-4 text-right">
                  <Button
                    variant="light"
                    onClick={() => handleToggleStatus(member.id)}
                    className="border border-gray-300 text-xs!"
                  >
                    {member.status === 'Aktiivinen' ? 'Laita tauolle' : 'Aktivoi'}
                  </Button>
                  <Button
                    variant="light"
                    onClick={() => handleRemoveMember(member.id)}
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

export default AdminMembers;
