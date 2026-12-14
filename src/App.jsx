import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import NewPassword from './pages/NewPassword.jsx';
import NextSchedule from './pages/NextSchedule.jsx';
import MySchedules from './pages/MySchedules.jsx';
import CalendarPage from './pages/CalendarPage.jsx';
import EventPage from './pages/EventPage.jsx';
import Unavailability from './pages/Unavailability.jsx';
import Members from './pages/Members.jsx';
import Ministries from './pages/Ministries.jsx';
import Services from './pages/Services.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/entrar" element={<Login />} />
      <Route path="/nova-senha" element={<NewPassword />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<NextSchedule />} />
          <Route path="minhas" element={<MySchedules />} />
          <Route path="calendario" element={<CalendarPage />} />
          <Route path="culto/:id" element={<EventPage />} />
          <Route path="indisponibilidade" element={<Unavailability />} />
          <Route element={<ProtectedRoute adminOnly />}>
            <Route path="membros" element={<Members />} />
            <Route path="ministerios" element={<Ministries />} />
            <Route path="cultos" element={<Services />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
