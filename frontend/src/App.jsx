import {BrowserRouter, Route, Routes, Outlet} from 'react-router';
import Button from './components/Button';
import TopNav from './components/TopNav';
import CustomerLayout from './components/CustomerLayout';
import CustomerDashboard from './views/CustomerDashboard';
import BookWorkout from './views/BookWorkout';

const topNavLinks = [
  {to: '/', label: 'Etusivu'},
  {to: '/treenit', label: 'Ohjatut treenit'},
  {to: '/jasenyys', label: 'Jäsenyys'},
  {to: '/toimipaikat', label: 'Toimipaikat'},
];

function App() {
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
            </div>
          }
        >
          <Route
            path="/"
            element={
              <div className="space-y-4">
                <h1 className="text-3xl font-bold">Etusivu</h1>
                <Button to="/jasenyys">Tutustu jäsenyyteen</Button>
              </div>
            }
          />
          <Route
            path="/treenit"
            element={<h1 className="text-3xl font-bold">Ohjatut treenit</h1>}
          />
          <Route
            path="/jasenyys"
            element={<h1 className="text-3xl font-bold">Jäsenyys</h1>}
          />
          <Route
            path="/toimipaikat"
            element={<h1 className="text-3xl font-bold">Toimipaikat</h1>}
          />
          <Route
            path="/kirjaudu"
            element={<h1 className="text-3xl font-bold">Liity / Kirjaudu</h1>}
          />
        </Route>

        <Route path="/asiakas" element={<CustomerLayout />}>
          <Route index element={<CustomerDashboard />} />
          <Route path="varaa" element={<BookWorkout />} />
          <Route path="aikataulu" element={<h1>Minun aikatauluni</h1>} />
          <Route path="varauskori" element={<h1>Varauskori</h1>} />
          <Route path="jasenyys" element={<h1>Jäsenyyteni</h1>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
