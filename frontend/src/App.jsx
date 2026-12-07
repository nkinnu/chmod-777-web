import {BrowserRouter, Route, Routes, Outlet} from 'react-router';
import {useEffect, useState} from 'react';
import {fetchData} from './utils/api';
import initialWorkouts from './data/workouts';
import BookingCart from './views/BookingCart';
import TopNav from './components/TopNav';
import Footer from './components/Footer';
import CustomerLayout from './components/CustomerLayout';
import Home from './views/Home';
import Login from './views/Login';
import Membership from './views/Membership';
import Workouts from './views/Workouts';
import Locations from './views/Locations';
import CustomerDashboard from './views/CustomerDashboard';
import BookWorkout from './views/BookWorkout';
import CustomerSchedule from './views/CustomerSchedule';
import CustomerMembership from './views/CustomerMembership';

const topNavLinks = [
  {to: '/', label: 'Etusivu'},
  {to: '/treenit', label: 'Ohjatut treenit'},
  {to: '/jasenyys', label: 'Jäsenyys'},
  {to: '/toimipaikat', label: 'Toimipaikat'},
];

function App() {
  const [workouts, setWorkouts] = useState(initialWorkouts);
  const [selectedIds, setSelectedIds] = useState([]);
  const [currentMembership, setCurrentMembership] = useState(null);
  const [locations, setLocations] = useState([]);

  // Fetch locations from the backend
  useEffect(() => {
    async function getLocations() {
      try {
        const data = await fetchData('/locations');
        setLocations(data);
      } catch (error) {
        console.error(error);
      }
    }

    getLocations();
  }, []);

  /**
   * Selects a workout for booking.
   *
   * @param {number} id - Workout ID.
   */
  function selectWorkout(id) {
    setSelectedIds((ids) => [...ids, id]);
  }

  /**
   * Removes a workout from the booking cart
   *
   * @param {number} id - Workout ID.
   */
  function removeWorkout(id) {
    setSelectedIds((ids) => ids.filter((selectedId) => selectedId !== id));
  }

  /**
   * Confirms the selected workouts.
   */
  function confirmBookings() {
    const updatedWorkouts = workouts.map((workout) => {
      if (selectedIds.includes(workout.id)) {
        return {
          ...workout,
          booked: true,
          spotsLeft: workout.spotsLeft - 1,
        };
      }

      return workout;
    });

    setWorkouts(updatedWorkouts);
    setSelectedIds([]);
  }

  /**
   * Cancels a confirmed booking.
   *
   * @param {number} id - Workout ID.
   */
  function cancelBooking(id) {
    const updatedWorkouts = workouts.map((workout) => {
      if (workout.id === id && workout.booked) {
        return {
          ...workout,
          booked: false,
          spotsLeft: workout.spotsLeft + 1,
        };
      }

      return workout;
    });

    setWorkouts(updatedWorkouts);
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          element={
            <div className="flex min-h-screen flex-col bg-background text-dark">
              <TopNav links={topNavLinks} />

              <main className="mx-auto w-full max-w-7xl flex-1 p-6">
                <Outlet />
              </main>
              <Footer />
            </div>
          }
        >
          <Route path="/" element={<Home locations={locations} />} />
          <Route path="/treenit" element={<Workouts workouts={workouts} />} />
          <Route path="/jasenyys" element={<Membership />} />
          <Route
            path="/toimipaikat"
            element={<Locations locations={locations} />}
          />
          <Route path="/kirjaudu" element={<Login />} />
        </Route>

        <Route path="/asiakas" element={<CustomerLayout />}>
          <Route
            index
            element={
              <CustomerDashboard
                workouts={workouts}
                currentMembership={currentMembership}
              />
            }
          />
          <Route
            path="varaa"
            element={
              <BookWorkout
                workouts={workouts}
                selectedIds={selectedIds}
                onBook={selectWorkout}
              />
            }
          />
          <Route
            path="aikataulu"
            element={
              <CustomerSchedule workouts={workouts} onCancel={cancelBooking} />
            }
          />
          <Route
            path="varauskori"
            element={
              <BookingCart
                workouts={workouts.filter((workout) =>
                  selectedIds.includes(workout.id)
                )}
                onRemove={removeWorkout}
                onConfirm={confirmBookings}
              />
            }
          />
          <Route
            path="jasenyys"
            element={
              <CustomerMembership
                currentMembership={currentMembership}
                onSelect={setCurrentMembership}
              />
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
