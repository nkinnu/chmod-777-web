/**
 * Displays a prominent frontdesk/admin announcement banner across the top of the infoscreen.
 * Renders nothing when no active banner is present.
 *
 * @param {Object} props - Component props.
 * @param {Object | null} props.banner - Active banner object ({title, message, severity}).
 * @returns InfoBanner component or null.
 */
function InfoBanner({banner}) {
  if (!banner) {
    return null;
  }

  const isUrgent = banner.severity === 'urgent';

  return (
    <section
      role={isUrgent ? 'alert' : 'status'}
      aria-live={isUrgent ? 'assertive' : 'polite'}
      className={`flex flex-wrap items-center gap-3 px-6 py-3.5 text-dark xl:gap-5 xl:px-8 xl:py-4 ${
        isUrgent ? 'bg-accent' : 'bg-primary'
      }`}
    >
      <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-dark px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white xl:text-sm">
        <svg
          aria-hidden="true"
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.2}
        >
          {isUrgent ? (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
            />
          ) : (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M11.25 11.25l.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z"
            />
          )}
        </svg>
        {isUrgent ? 'Tärkeä ilmoitus' : 'Tiedote'}
      </span>

      <div className="flex flex-1 flex-wrap items-baseline gap-x-3 gap-y-0.5">
        {banner.title && (
          <h2 className="text-lg font-extrabold xl:text-2xl">{banner.title}</h2>
        )}
        {banner.message && (
          <p className="text-base font-medium xl:text-xl">{banner.message}</p>
        )}
      </div>
    </section>
  );
}

export default InfoBanner;
