import Button from '../Button';
import {getLocationName} from '../../services/adminService';

const ROLE_BADGE_CLASSES = {
  Admin: 'bg-dark text-primary',
  Frontdesk: 'bg-primary/60 text-dark',
  Ohjaaja: 'bg-sky-100 text-sky-900',
};

const SHIFT_BADGE_CLASSES = {
  Paikalla: 'bg-green-100 text-green-800',
  Vuorossa: 'bg-emerald-100 text-emerald-800',
  Vapaalla: 'bg-gray-100 text-gray-600',
};

/**
 * Displays the Team / Staff management summary panel on the Admin Dashboard overview.
 *
 * @param {Object} props - Component props.
 * @param {Array<Object>} props.staff - Staff list.
 * @param {Array<Object>} props.locations - Gym locations list.
 * @returns TeamSummaryCard component.
 */
function TeamSummaryCard({staff = [], locations = []}) {
  const roleCounts = staff.reduce(
    (acc, member) => {
      acc[member.role] = (acc[member.role] || 0) + 1;
      return acc;
    },
    {Admin: 0, Frontdesk: 0, Ohjaaja: 0}
  );

  return (
    <section
      aria-labelledby="team-summary-heading"
      className="rounded-xl border border-black/5 bg-white p-6 shadow-sm"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="team-summary-heading" className="text-xl font-bold text-dark">
            Tiimi / Henkilöstöhallinta
          </h2>
          <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-dark px-2.5 py-1 text-primary">
              Admin: {roleCounts.Admin}
            </span>
            <span className="rounded-full bg-primary/60 px-2.5 py-1 text-dark">
              Frontdesk: {roleCounts.Frontdesk}
            </span>
            <span className="rounded-full bg-sky-100 px-2.5 py-1 text-sky-900">
              Ohjaaja: {roleCounts.Ohjaaja}
            </span>
          </div>
        </div>

        <Button to="/admin/henkilosto">Hallinnoi henkilöstöä</Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
              <th className="pb-3 font-semibold">Nimi</th>
              <th className="pb-3 font-semibold">Rooli</th>
              <th className="pb-3 font-semibold">Toimipaikka</th>
              <th className="pb-3 font-semibold">Sähköposti</th>
              <th className="pb-3 font-semibold">Tila</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {staff.slice(0, 6).map((member) => (
              <tr key={member.id} className="hover:bg-background/50">
                <td className="py-3 font-semibold text-dark">{member.name}</td>
                <td className="py-3">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      ROLE_BADGE_CLASSES[member.role] ||
                      'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {member.role}
                  </span>
                </td>
                <td className="py-3 text-gray-700">
                  {getLocationName(member.locationSlug, locations)}
                </td>
                <td className="py-3 text-gray-500">{member.email}</td>
                <td className="py-3">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      SHIFT_BADGE_CLASSES[member.shiftStatus] ||
                      'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {member.shiftStatus}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default TeamSummaryCard;
