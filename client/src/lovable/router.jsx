import { NavLink, useNavigate as useNav } from 'react-router-dom';

export function Link({ to, className = '', activeProps, ...props }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) => `${className} ${isActive ? activeProps?.className || '' : ''}`}
      {...props}
    />
  );
}

export const useNavigate = () => {
  const navigate = useNav();
  return ({ to }) => navigate(to);
};

export const createFileRoute = () => (options) => options;
