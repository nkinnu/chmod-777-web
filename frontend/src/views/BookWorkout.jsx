import {useState} from 'react';
import WorkoutCard from '../components/WorkoutCard';

// MOCK DATA
const workouts = [
  {
    id: 1,
    name: 'BodyPump',
    category: 'Voima',
    color: 'bg-green-400',
    day: 'Tiistai',
    date: '1.12.',
    description: 'Koko kehon lihaskuntotreeni.',
    time: '17.00',
    duration: 60,
    location: 'Helsinki',
    instructor: 'Laura',
    spotsLeft: 8,
    booked: true,
  },
  {
    id: 2,
    name: 'HIIT',
    category: 'Kestävyys',
    color: 'bg-red-400',
    day: 'Keskiviikko',
    date: '2.12.',
    description: 'Tehokas intervalliharjoitus.',
    time: '16.00',
    duration: 45,
    location: 'Helsinki',
    instructor: 'Mikko',
    spotsLeft: 15,
    booked: false,
  },
  {
    id: 3,
    name: 'Jooga',
    category: 'Liikkuvuus',
    color: 'bg-sky-300',
    day: 'Perjantai',
    date: '4.12.',
    description: 'Rauhallinen liikkuvuusharjoitus.',
    time: '15.00',
    duration: 60,
    location: 'Helsinki',
    instructor: 'Anna',
    spotsLeft: 2,
    booked: false,
  },
];

/**
 * Displays available workouts for booking
 *
 * @returns Workout booking view.
 */
function BookWorkout() {
  const [selectedIds, setSelectedIds] = useState([]);

  /**
   * Selects a workout for booking.
   *
   * @param {number} id - Workout ID.
   */
  function selectWorkout(id) {
    setSelectedIds([...selectedIds, id]);
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Varaa tunti</h1>

      <div className="space-y-6">
        {workouts.map((workout) => (
          <WorkoutCard
            key={workout.id}
            workout={workout}
            selected={selectedIds.includes(workout.id)}
            onBook={selectWorkout}
          />
        ))}
      </div>
    </div>
  );
}

export default BookWorkout;
