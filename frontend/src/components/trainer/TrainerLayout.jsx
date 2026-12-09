import {useCallback, useEffect, useState} from 'react';
import {Outlet} from 'react-router';
import DashboardNav from '../DashboardNav';
import Footer from '../Footer';
import Sidebar from '../Sidebar';
import {
  initialFirstTimers,
  initialSampleParticipants,
  initialTrainerLeaderboard,
  initialTrainerReviews,
} from '../../data/trainerMockData';
import {
  fetchLiveAdminState,
  loadAdminState,
  saveAdminState,
} from '../../services/adminService';
import {getStoredAuth} from '../../services/apiClient';

const TRAINER_STORAGE_KEY = 'moveit_trainer_v1';

const trainerSections = [
  {
    title: 'Hallintapaneeli',
    links: [
      {to: '/ohjaaja', label: 'Yleisnäkymä', end: true},
      {to: '/ohjaaja/tunnit', label: 'Omat tunnit'},
      {to: '/ohjaaja/aikataulu', label: 'Minun aikatauluni'},
      {to: '/ohjaaja/osallistujat', label: 'Osallistujat'},
      {to: '/ohjaaja/palautteet', label: 'Palautteet'},
    ],
  },
  {
    title: 'Tilinhallinta',
    links: [
      {to: '/ohjaaja/asetukset', label: 'Asetukset'},
      {to: '/ohjaaja/apukeskus', label: 'Apukeskus', disabled: true},
    ],
  },
];

function loadTrainerLocalState() {
  const defaults = {
    firstTimers: initialFirstTimers,
    participants: initialSampleParticipants,
    notesByClassId: {},
  };

  try {
    const raw = window.localStorage.getItem(TRAINER_STORAGE_KEY);
    if (!raw) {
      return defaults;
    }
    const parsed = JSON.parse(raw);
    return {
      firstTimers: parsed.firstTimers || defaults.firstTimers,
      participants: parsed.participants || defaults.participants,
      notesByClassId: parsed.notesByClassId || {},
    };
  } catch {
    return defaults;
  }
}

function saveTrainerLocalState(state) {
  try {
    window.localStorage.setItem(TRAINER_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors.
  }
}

/**
 * Shared layout shell for the Ohjaaja (Trainer / Instructor) workspace (/ohjaaja/*).
 * Loads live classes/locations from /api/v1 when online and matches them to the active trainer.
 *
 * @returns TrainerLayout component.
 */
function TrainerLayout() {
  const sessionUser = getStoredAuth()?.user;
  const [adminState, setAdminState] = useState(() => loadAdminState());
  const [trainerState, setTrainerState] = useState(() =>
    loadTrainerLocalState()
  );

  const trainerNames = Array.from(
    new Set([
      ...initialTrainerLeaderboard.map((item) => item.name),
      ...(adminState.staff || [])
        .filter((s) => s.role === 'Ohjaaja')
        .map((s) => s.name),
    ])
  );

  const [activeTrainerName, setActiveTrainerName] = useState(() => {
    if (sessionUser?.role === 'ohjaaja' && sessionUser?.name) {
      return sessionUser.name;
    }
    return trainerNames[0] || 'Mikko Virtanen';
  });

  useEffect(() => {
    const controller = new AbortController();

    fetchLiveAdminState(loadAdminState(), controller.signal)
      .then(({online, state}) => {
        if (!controller.signal.aborted && online) {
          setAdminState(state);
        }
      })
      .catch(() => {
        // Keep local mock fallback when offline.
      });

    return () => controller.abort();
  }, []);

  const updateAdminState = useCallback((updater) => {
    setAdminState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveAdminState(next);
      return next;
    });
  }, []);

  const updateTrainerState = useCallback((updater) => {
    setTrainerState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveTrainerLocalState(next);
      return next;
    });
  }, []);

  const myClasses = (adminState.classes || []).filter(
    (cls) =>
      cls.instructor?.toLowerCase() === activeTrainerName.toLowerCase() ||
      cls.instructor
        ?.toLowerCase()
        .startsWith(activeTrainerName.split(' ')[0].toLowerCase())
  );

  const myFirstTimers = (trainerState.firstTimers || []).filter(
    (item) => item.instructor === activeTrainerName
  );
  const myReviews = initialTrainerReviews.filter(
    (item) => item.instructor === activeTrainerName
  );

  const trainerSwitcher =
    sessionUser?.role === 'ohjaaja' ? null : (
      <div className="flex flex-wrap items-center gap-2.5">
        <label
          htmlFor="trainer-profile-select"
          className="text-xs font-semibold uppercase tracking-wider text-gray-500"
        >
          Ohjaaja
        </label>
        <select
          id="trainer-profile-select"
          value={activeTrainerName}
          onChange={(e) => setActiveTrainerName(e.target.value)}
          className="rounded-md border border-gray-300 bg-white py-1.5 pl-3 pr-9 text-sm font-semibold text-dark"
        >
          {trainerNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>
    );

  return (
    <div className="flex min-h-screen flex-col bg-background text-dark md:flex-row">
      <Sidebar sections={trainerSections} />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardNav
          leftContent={trainerSwitcher}
          actionLabel="Aikataulu"
          actionTo="/ohjaaja/aikataulu"
          profileTo="/ohjaaja/asetukset"
        />

        <main className="flex-1 p-6">
          <Outlet
            context={{
              adminState,
              updateAdminState,
              trainerState,
              updateTrainerState,
              activeTrainerName,
              myClasses,
              myFirstTimers,
              myReviews,
              leaderboard: initialTrainerLeaderboard,
            }}
          />
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default TrainerLayout;
