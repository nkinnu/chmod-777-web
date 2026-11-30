import WorkoutCard from '../components/WorkoutCard';
import Button from '../components/Button';

/**
 * Displays available workouts for booking
 *
 * @param {Object} props - Component props.
 * @param {Array} props.workouts - Workout information.
 * @param {Array} props.selectedIds - Selected workout IDs.
 * @param {Function} props.onBook - Workout selection handler.
 * @returns Workout booking view.
 */
function BookWorkout({workouts, selectedIds, onBook}) {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Varaa tunti</h1>
      <div className="flex justify-end mb-6">
        <Button to="/asiakas/varauskori">
          Varauskori ({selectedIds.length})
        </Button>
      </div>
      <div className="space-y-6">
        {workouts.map((workout) => (
          <WorkoutCard
            key={workout.id}
            workout={workout}
            selected={selectedIds.includes(workout.id)}
            onBook={onBook}
          />
        ))}
      </div>
    </div>
  );
}

export default BookWorkout;
