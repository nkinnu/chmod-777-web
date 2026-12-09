import {useOutletContext} from 'react-router';

/**
 * Displays the trainer's average rating, MoveIT monthly instructor leaderboard,
 * and recent customer reviews.
 *
 * @returns TrainerRatings view.
 */
function TrainerRatings() {
  const {activeTrainerName, myReviews, leaderboard} = useOutletContext();

  const myStats = leaderboard.find(
    (entry) => entry.name === activeTrainerName
  ) || {
    name: activeTrainerName,
    avgRating: 4.8,
    reviewCount: myReviews.length,
    classesThisMonth: 16,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-dark">
          Palautteet &amp; Leaderboard
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          {activeTrainerName} · asiakasarviot ja MoveIT-ohjaajien kuukauden
          sijoitus
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Leaderboard */}
        <section className="rounded-xl border border-black/5 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-dark">
              Ohjaajien kuukauden Leaderboard
            </h2>
            <span className="rounded-full bg-dark px-3 py-1 text-xs font-bold text-primary">
              Oma keskiarvo: {myStats.avgRating.toFixed(1)} ★
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
                  <th className="pb-3 font-semibold">#</th>
                  <th className="pb-3 font-semibold">Ohjaaja</th>
                  <th className="pb-3 font-semibold">Toimipaikka</th>
                  <th className="pb-3 font-semibold">Tunnit / kk</th>
                  <th className="pb-3 text-right font-semibold">AVG Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {leaderboard.map((entry, idx) => {
                  const isMe = entry.name === activeTrainerName;
                  return (
                    <tr
                      key={entry.name}
                      className={isMe ? 'bg-primary/40 font-bold' : ''}
                    >
                      <td className="py-3 tabular-nums font-bold text-dark">
                        #{idx + 1}
                      </td>
                      <td className="py-3 font-semibold text-dark">
                        {entry.name}
                      </td>
                      <td className="py-3 text-gray-600">{entry.location}</td>
                      <td className="py-3 tabular-nums text-gray-700">
                        {entry.classesThisMonth}
                      </td>
                      <td className="py-3 text-right font-extrabold tabular-nums text-dark">
                        {entry.avgRating.toFixed(1)} ★{' '}
                        <span className="text-xs font-normal text-gray-500">
                          ({entry.reviewCount})
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Recent reviews */}
        <section className="rounded-xl border border-black/5 bg-white p-6 shadow-sm lg:col-span-5">
          <h2 className="mb-4 text-xl font-bold text-dark">
            Viimeisimmät palautteet
          </h2>

          {myReviews.length === 0 ? (
            <p className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
              Ei vielä kirjallisia asiakaspalautteita.
            </p>
          ) : (
            <ul className="space-y-3">
              {myReviews.map((review) => (
                <li
                  key={review.id}
                  className="rounded-lg border border-gray-200 bg-background/60 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-dark">{review.className}</p>
                    <span className="rounded-full bg-dark px-2.5 py-0.5 text-xs font-bold tabular-nums text-primary">
                      {review.rating}.0 ★
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-gray-700">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                  <p className="mt-1.5 text-xs text-gray-500">{review.date}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default TrainerRatings;
