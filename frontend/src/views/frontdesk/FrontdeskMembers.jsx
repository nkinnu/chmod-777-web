import {useState} from 'react';
import {useOutletContext} from 'react-router';
import Button from '../../components/Button';
import {getLocationName} from '../../services/adminService';

/**
 * Frontdesk member lookup, check-in desk, and new member registration view.
 * Allows searching across all locations (visiting customers) or filtering to the shift location.
 *
 * @returns FrontdeskMembers view.
 */
function FrontdeskMembers() {
  const {adminState, updateAdminState, activeLocation, activeLocationSlug} =
    useOutletContext();

  const [query, setQuery] = useState('');
  const [onlyCurrentLocation, setOnlyCurrentLocation] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [checkedInIds, setCheckedInIds] = useState([]);
  const [feedback, setFeedback] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [membershipPlan, setMembershipPlan] = useState('Plus');

  const filteredMembers = (adminState.members || []).filter((member) => {
    const matchesLoc =
      !onlyCurrentLocation || member.locationSlug === activeLocationSlug;
    const lower = query.trim().toLowerCase();
    const matchesQuery =
      !lower ||
      member.name.toLowerCase().includes(lower) ||
      member.email.toLowerCase().includes(lower);
    return matchesLoc && matchesQuery;
  });

  const handleRegisterMember = (event) => {
    event.preventDefault();
    if (!name.trim() || !email.trim()) {
      return;
    }

    const newMember = {
      id: Date.now(),
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || '—',
      membershipPlan,
      locationSlug: activeLocationSlug,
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
    setFeedback(
      `Uusi jäsen "${newMember.name}" rekisteröity toimipaikalle ${activeLocation?.name}.`
    );
  };

  const handleCheckIn = (member) => {
    if (checkedInIds.includes(member.id)) {
      return;
    }
    setCheckedInIds((prev) => [...prev, member.id]);
    updateAdminState((prev) => {
      const currentMetrics = prev.locationMetrics?.[activeLocationSlug] || {
        visitorsToday: 0,
        dailyCapacity: 180,
        classOccupancyPercent: 0,
        activeMembers: 0,
      };
      return {
        ...prev,
        locationMetrics: {
          ...(prev.locationMetrics || {}),
          [activeLocationSlug]: {
            ...currentMetrics,
            visitorsToday: (currentMetrics.visitorsToday || 0) + 1,
          },
        },
      };
    });
    setFeedback(
      `${member.name} kirjattu sisään (${activeLocation?.name}).`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark">
            Jäsenet &amp; sisäänkirjaus
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Tarkista jäsenyys, kirjaa asiakas sisään tai rekisteröi uusi jäsen
            vastaanotossa.
          </p>
        </div>

        <Button onClick={() => setShowForm((prev) => !prev)}>
          {showForm ? 'Sulje lomake' : '+ Rekisteröi uusi jäsen'}
        </Button>
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-lg border border-dark/15 bg-primary/40 px-4 py-3 text-sm font-medium text-dark"
        >
          {feedback}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleRegisterMember}
          className="rounded-xl border border-black/5 bg-white p-6 shadow-sm"
        >
          <h2 className="mb-4 text-lg font-bold text-dark">
            Uusi jäsen ({activeLocation?.name})
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
          </div>
          <div className="mt-4">
            <Button type="submit">Tallenna jäsen</Button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-black/5 bg-white p-4 shadow-sm">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Hae jäsentä nimellä tai sähköpostilla..."
          className="min-w-60 flex-1 rounded-md border border-gray-300 p-2.5 text-sm"
        />
        <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={onlyCurrentLocation}
            onChange={(e) => setOnlyCurrentLocation(e.target.checked)}
            className="h-4 w-4 accent-dark"
          />
          <span>Vain {activeLocation?.name}</span>
        </label>
      </div>

      <div className="overflow-x-auto rounded-xl border border-black/5 bg-white shadow-sm">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
              <th className="p-4 font-semibold">Jäsen</th>
              <th className="p-4 font-semibold">Jäsenyys</th>
              <th className="p-4 font-semibold">Kotitoimipaikka</th>
              <th className="p-4 font-semibold">Tila</th>
              <th className="p-4 text-right font-semibold">Sisäänkirjaus</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredMembers.map((member) => {
              const checkedIn = checkedInIds.includes(member.id);
              return (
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
                  <td className="p-4 text-right">
                    <Button
                      variant={checkedIn ? 'light' : 'dark'}
                      disabled={checkedIn || member.status !== 'Aktiivinen'}
                      onClick={() => handleCheckIn(member)}
                      className={
                        checkedIn ? 'border border-green-300 text-green-800!' : ''
                      }
                    >
                      {checkedIn ? 'Kirjattu sisään' : 'Kirjaa sisään'}
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default FrontdeskMembers;
