import { Outlet } from 'react-router';
import BottomNavigation from '../components/BottomNavigation';

export default function MainLayout() {
  return (
    <div className="app-shell">

      <main className="app-content">
        <Outlet />
      </main>

      <BottomNavigation />

    </div>
  );
}