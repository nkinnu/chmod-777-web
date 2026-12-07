/**
 * Displays current gym announcements for customers in the lobby.
 *
 * @param {Object} props - Component props.
 * @param {Array<Object>} props.announcements - List of location announcements.
 * @returns AnnouncementsCard component.
 */
function AnnouncementsCard({announcements = []}) {
  return (
    <section
      aria-labelledby="announcements-heading"
      className="flex flex-col rounded-2xl border border-white/10 bg-white/5 p-5 xl:p-6"
    >
      <div className="mb-3.5">
        <h2
          id="announcements-heading"
          className="text-xl font-bold tracking-tight text-white xl:text-2xl"
        >
          Tiedotteet
        </h2>
      </div>

      {announcements.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/15 p-4 text-sm text-white/60">
          Ei ajankohtaisia tiedotteita.
        </p>
      ) : (
        <ul className="space-y-3">
          {announcements.slice(0, 3).map((item) => (
            <li
              key={item.id}
              className="rounded-xl border border-white/10 bg-black/25 px-4 py-3"
            >
              <h3 className="text-base font-bold text-primary xl:text-lg">
                {item.title}
              </h3>
              <p className="mt-1 text-sm leading-snug text-white/85 xl:text-base">
                {item.body}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default AnnouncementsCard;
