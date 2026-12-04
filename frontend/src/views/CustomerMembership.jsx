import MembershipCard from '../components/MembershipCard';
import memberships from '../data/memberships';

/**
 * Displays the available memberships and current membership.
 *
 * @param {Object} props - Component props.
 * @param {Object} props.currentMembership - Current membership.
 * @param {Function} props.onSelect - Membership selection handler.
 * @returns Customer membership view.
 */
function CustomerMembership({currentMembership, onSelect}) {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Jäsenyyteni</h1>
      <div className="bg-white rounded-lg shadow-sm p-6">
        {currentMembership ? (
          <>
            <h2 className="text-xl font-bold">
              Nykyinen jäsenyytesi: {currentMembership.name}
            </h2>
            <p className="text-green-700 mt-2">Aktiivinen</p>
          </>
        ) : (
          <>
            <h2 className="text-xl font-bold">Olet kokeilujaksolla</h2>
            <p>Valitse itsellesi sopiva jäsenyys</p>
          </>
        )}
      </div>

      <h2 className="text-2xl font-bold">Jäsenyysvaihtoehdot</h2>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {memberships.map((membership) => {
          const isCurrent = currentMembership?.id === membership.id;

          return (
            <MembershipCard
              key={membership.id}
              membership={membership}
              selected={isCurrent}
              onSelect={onSelect}
            />
          );
        })}
      </div>
    </div>
  );
}

export default CustomerMembership;
