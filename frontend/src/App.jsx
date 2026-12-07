import {BrowserRouter, Route, Routes, Outlet, Navigate} from 'react-router';
import {useEffect, useState} from 'react';
import {fetchData} from './utils/api';
import {weekdays, categories, categoryColors} from './data/workoutConstants';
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
  const [workouts, setWorkouts] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [currentMembership, setCurrentMembership] = useState(null);
  const [locations, setLocations] = useState([]);
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(
    Boolean(sessionStorage.getItem('token'))
  );

  // Fetch locations and workouts from the backend
  useEffect(() => {
    async function getData() {
      try {
        const locationData = await fetchData('/locations');
        setLocations(locationData);

        const classData = await fetchData('/classes');

        const updatedWorkouts = classData.map((item) => {
          const location = locationData.find(
            (location) => location.id === item.location_id
          );

          return {
            id: item.id,
            name: item.title_fi,
            category: categories[item.category],
            color: categoryColors[item.category],
            day: weekdays[item.weekday],
            date: new Date(item.date + 'T00:00:00').toLocaleDateString(
              'fi-FI',
              {day: 'numeric', month: 'numeric'}
            ),
            eventDate: item.date,
            description: item.description_fi,
            time: item.start_time,
            duration: item.duration_minutes,
            location: location?.name || 'Tuntematon toimipaikka',
            locationId: item.location_id,
            instructor: item.instructor,
            spotsLeft: item.available_slots,
            price: item.price,
            booked: false,
          };
        });

        setWorkouts(updatedWorkouts);
      } catch (error) {
        console.error(error);
      }
    }

    getData();
  }, []);

  // Restore the customer session
  useEffect(() => {
    async function getUser() {
      const token = sessionStorage.getItem('token');

      if (!token) {
        return;
      }

      try {
        const data = await fetchData('/auth/me', {
          headers: {
            Authorization: 'Bearer ' + token,
          },
        });

        if (data.role !== 'customer') {
          throw new Error('Invalid customer role');
        }

        setUser(data);
      } catch (error) {
        console.error(error);
        sessionStorage.removeItem('token');
      } finally {
        setCheckingAuth(false);
      }
    }

    getUser();
  }, []);

  /**
   * Saves the authenticated customer.
   */
  function login(result) {
    if (result.user.role !== 'customer') {
      throw new Error('Kirjaudu asiakastunnuksilla.');
    }

    sessionStorage.setItem('token', result.token);
    setUser(result.user);
  }

  /**
   * Logs out the customer.
   */
  function logout() {
    sessionStorage.removeItem('token');
    setUser(null);
    setSelectedIds([]);
    setCurrentMembership(null);
  }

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
          <Route path="/kirjaudu" element={<Login onLogin={login} />} />
        </Route>

        <Route
          path="/asiakas"
          element={
            checkingAuth ? null : user ? (
              <CustomerLayout onLogout={logout} />
            ) : (
              <Navigate to="/kirjaudu" replace />
            )
          }
        >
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
