import {BrowserRouter, Route, Routes, Outlet, Navigate} from 'react-router';
import {useEffect, useState} from 'react';
import {fetchData} from './utils/api';
import {clearStoredAuth, setStoredAuth} from './services/apiClient';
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
import TrainerLayout from './components/trainer/TrainerLayout';
import TrainerDashboard from './views/trainer/TrainerDashboard';
import TrainerClasses from './views/trainer/TrainerClasses';
import TrainerSchedule from './views/trainer/TrainerSchedule';
import TrainerParticipants from './views/trainer/TrainerParticipants';
import TrainerRatings from './views/trainer/TrainerRatings';
import TrainerSettings from './views/trainer/TrainerSettings';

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
  const [bookings, setBookings] = useState([]);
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

  // Restore the authenticated session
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

        setStoredAuth({token, user: data});
        setUser(data);
      } catch (error) {
        console.error(error);
        clearStoredAuth();
      } finally {
        setCheckingAuth(false);
      }
    }

    getUser();
  }, []);

  // Fetch customer's bookings when logged in as customer.
  useEffect(() => {
    if (!user || user.role !== 'customer') {
      return;
    }

    let ignore = false;

    async function getBookings() {
      try {
        const data = await fetchData('/bookings/my', {
          headers: {
            Authorization: 'Bearer ' + sessionStorage.getItem('token'),
          },
        });

        if (!ignore) {
          setBookings(data);
        }
      } catch (error) {
        console.error(error);
      }
    }

    getBookings();

    return () => {
      ignore = true;
    };
  }, [user]);

  /**
   * Saves the authenticated user across all supported roles.
   */
  function login(result) {
    setStoredAuth({token: result.token, user: result.user});
    setUser(result.user);
  }

  // Match workouts with the customers bookings
  const customerWorkouts = workouts.map((workout) => {
    const booking = bookings.find(
      (booking) =>
        booking.class_info.id === workout.id &&
        booking.class_info.date === workout.eventDate &&
        booking.status !== 'cancelled'
    );

    return {
      ...workout,
      booked: Boolean(booking),
      bookingId: booking?.booking_id,
    };
  });

  // Get the customers upcoming bookings
  const bookedWorkouts = bookings
    .filter(
      (booking) =>
        booking.status !== 'cancelled' &&
        new Date(booking.class_info.date + 'T' + booking.class_info.time) >
          new Date()
    )
    .map((booking) => {
      const info = booking.class_info;
      const workout = workouts.find((workout) => workout.id === info.id);
      const date = new Date(info.date + 'T00:00:00');

      return {
        ...workout,
        id: info.id,
        bookingId: booking.booking_id,
        name: info.title,
        eventDate: info.date,
        day: date.toLocaleDateString('fi-FI', {weekday: 'long'}),
        date: date.toLocaleDateString('fi-FI', {
          day: 'numeric',
          month: 'numeric',
        }),
        time: info.time,
        location: locations.find(
          (location) => location.id === booking.location_id
        )?.name,
      };
    })
    .sort((a, b) => (a.eventDate + a.time).localeCompare(b.eventDate + b.time));

  /**
   * Logs out the current user and clears stored tokens.
   */
  function logout() {
    clearStoredAuth();
    setUser(null);
    setSelectedIds([]);
    setCurrentMembership(null);
    setBookings([]);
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
  async function confirmBookings() {
    const token = sessionStorage.getItem('token');

    const selectedWorkouts = workouts.filter((workout) =>
      selectedIds.includes(workout.id)
    );

    try {
      for (const workout of selectedWorkouts) {
        const booking = await fetchData('/bookings', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + token,
          },
          body: JSON.stringify({
            location_id: workout.locationId,
            class_id: workout.id,
            event_date: workout.eventDate,
            items: [],
          }),
        });

        setBookings((bookings) => [...bookings, booking]);

        setWorkouts((workouts) =>
          workouts.map((item) =>
            item.id === workout.id
              ? {...item, spotsLeft: item.spotsLeft - 1}
              : item
          )
        );

        removeWorkout(workout.id);
      }

      return true;
    } catch (error) {
      alert(error.message);
      return false;
    }
  }

  /**
   * Cancels a confirmed booking.
   *
   * @param {number} bookingId - Booking ID.
   */
  async function cancelBooking(bookingId) {
    try {
      const booking = await fetchData('/bookings/' + bookingId + '/cancel', {
        method: 'PATCH',
        headers: {
          Authorization: 'Bearer ' + sessionStorage.getItem('token'),
        },
      });

      setBookings((bookings) =>
        bookings.map((item) => (item.booking_id === bookingId ? booking : item))
      );

      setWorkouts((workouts) =>
        workouts.map((item) =>
          item.id === booking.class_info.id &&
          item.eventDate === booking.class_info.date
            ? {...item, spotsLeft: item.spotsLeft + 1}
            : item
        )
      );
    } catch (error) {
      alert(error.message);
    }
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
                bookedWorkouts={bookedWorkouts}
                currentMembership={currentMembership}
              />
            }
          />
          <Route
            path="varaa"
            element={
              <BookWorkout
                workouts={customerWorkouts}
                selectedIds={selectedIds}
                onBook={selectWorkout}
              />
            }
          />
          <Route
            path="aikataulu"
            element={
              <CustomerSchedule
                bookedWorkouts={bookedWorkouts}
                onCancel={cancelBooking}
              />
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

        <Route path="/ohjaaja" element={<TrainerLayout />}>
          <Route index element={<TrainerDashboard />} />
          <Route path="tunnit" element={<TrainerClasses />} />
          <Route path="aikataulu" element={<TrainerSchedule />} />
          <Route path="osallistujat" element={<TrainerParticipants />} />
          <Route path="palautteet" element={<TrainerRatings />} />
          <Route path="asetukset" element={<TrainerSettings />} />
        </Route>

        <Route path="/infonaytto/:screenToken" element={<InfoScreen />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
