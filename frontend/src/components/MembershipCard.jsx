import Button from './Button';

/**
 * Displays the information of a membership.
 *
 * @param {Object} props - Component props.
 * @param {Object} props.membership - Membership information.
 * @param {boolean} props.selected - Whether the membership is selected.
 * @param {Function} props.onSelect - Membership selection handler.
 * @param {string} props.buttonText - Button label.
 * @returns Membership card component.
 */
function MembershipCard({
  membership,
  selected,
  onSelect,
  buttonText = 'Valitse jäsenyys',
}) {
  return (
    <article className="flex flex-col bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-2xl font-bold mb-4">{membership.name}</h2>
      <p className="text-3xl font-bold">{membership.price} €</p>
      <p className="text-gray-500 mb-6">/ {membership.period}</p>
      <ul className="space-y-3 mb-6">
        {membership.features.map((feature) => (
          <li key={feature}>&#10003; {feature}</li>
        ))}
      </ul>
      <Button
        className="w-full mt-auto"
        onClick={() => onSelect(membership)}
        disabled={selected}
      >
        {selected ? 'Nykyinen jäsenyys' : buttonText}
      </Button>
    </article>
  );
}

export default MembershipCard;
