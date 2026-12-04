import { NavLink } from 'react-router';

import {
  House,
  ClipboardList,
  Dumbbell,
  ChartLine,
} from 'lucide-react';

const navigationItems = [
  {
    path: '/',
    label: 'Inicio',
    icon: House,
  },
  {
    path: '/routines',
    label: 'Rutinas',
    icon: ClipboardList,
  },
  {
    path: '/workout',
    label: 'Entrenar',
    icon: Dumbbell,
  },
  {
    path: '/progress',
    label: 'Progreso',
    icon: ChartLine,
  },
];

export default function BottomNavigation() {
  return (
    <nav
      className="bottom-navigation"
      aria-label="Navegación principal"
    >
      {navigationItems.map(({ path, label, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          end={path === '/'}
          className={({ isActive }) =>
            `nav-item ${isActive ? 'active' : ''}`
          }
        >
          <Icon size={23} aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}