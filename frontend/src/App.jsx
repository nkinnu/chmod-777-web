import {BrowserRouter, Route, Routes} from 'react-router';
import Button from './components/Button';
import TopNav from './components/TopNav';

const topNavLinks = [
  {to: '/', label: 'Etusivu'},
  {to: '/treenit', label: 'Ohjatut treenit'},
  {to: '/jasenyys', label: 'Jäsenyys'},
  {to: '/toimipaikat', label: 'Toimipaikat'},
];

function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-background text-dark">
        <TopNav links={topNavLinks} />

        <main className="mx-auto w-full max-w-7xl flex-1 p-6">
          <Routes>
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
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
