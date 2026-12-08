import {BrowserRouter, Route, Routes, Outlet} from 'react-router';
import {useState} from 'react';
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
import InfoScreen from './views/InfoScreen';
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './views/admin/AdminDashboard';
import AdminLocations from './views/admin/AdminLocations';
import AdminClasses from './views/admin/AdminClasses';
import AdminInfoScreens from './views/admin/AdminInfoScreens';
import AdminRentals from './views/admin/AdminRentals';
import AdminMembers from './views/admin/AdminMembers';
import AdminStaff from './views/admin/AdminStaff';
import AdminSettings from './views/admin/AdminSettings';
import FrontdeskLayout from './components/frontdesk/FrontdeskLayout';
import FrontdeskDashboard from './views/frontdesk/FrontdeskDashboard';
import FrontdeskClasses from './views/frontdesk/FrontdeskClasses';
import FrontdeskRentals from './views/frontdesk/FrontdeskRentals';
import FrontdeskMembers from './views/frontdesk/FrontdeskMembers';
import FrontdeskInfoScreen from './views/frontdesk/FrontdeskInfoScreen';
import FrontdeskSettings from './views/frontdesk/FrontdeskSettings';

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
          <Route path="/" element={<Home />} />
          <Route path="/treenit" element={<Workouts workouts={workouts} />} />
          <Route path="/jasenyys" element={<Membership />} />
          <Route path="/toimipaikat" element={<Locations />} />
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

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="toimipaikat" element={<AdminLocations />} />
          <Route path="tunnit" element={<AdminClasses />} />
          <Route path="infonaytot" element={<AdminInfoScreens />} />
          <Route path="vuokrat" element={<AdminRentals />} />
          <Route path="jasenet" element={<AdminMembers />} />
          <Route path="henkilosto" element={<AdminStaff />} />
          <Route path="asetukset" element={<AdminSettings />} />
        </Route>

        <Route path="/frontdesk" element={<FrontdeskLayout />}>
          <Route index element={<FrontdeskDashboard />} />
          <Route path="tunnit" element={<FrontdeskClasses />} />
          <Route path="vuokrat" element={<FrontdeskRentals />} />
          <Route path="jasenet" element={<FrontdeskMembers />} />
          <Route path="infonaytto" element={<FrontdeskInfoScreen />} />
          <Route path="asetukset" element={<FrontdeskSettings />} />
        </Route>

        <Route path="/infonaytto/:screenToken" element={<InfoScreen />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
