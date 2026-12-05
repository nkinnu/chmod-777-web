import {useNavigate} from 'react-router';
import MembershipCard from '../components/MembershipCard';
import memberships from '../data/memberships';

/**
 * Displays the available memberships to public users.
 *
 * @returns Membership view.
 */
function Membership() {
  const navigate = useNavigate();

  return (
    <div className="space-y-8">
      <section className="text-center space-y-4 py-8">
        <h1 className="text-4xl font-bold">Löydä itsellesi sopiva jäsenyys</h1>
        <p className="text-lg text-gray-600">
          Liity jäseneksi ja aloita liikkuminen jo tänään!
        </p>
      </section>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {memberships.map((membership) => (
          <MembershipCard
            key={membership.id}
            membership={membership}
            selected={false}
            onSelect={() => navigate('/kirjaudu')}
            buttonText="Liity jäseneksi"
          />
        ))}
      </div>
      <p className="text-sm text-gray-500 text-center">
        Jäsenyyden tilaaminen edellyttää kirjautumista.
      </p>
    </div>
  );
}

export default Membership;
