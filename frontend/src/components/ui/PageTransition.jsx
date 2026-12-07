import { useLocation, useOutlet } from 'react-router-dom';
import { motion } from 'framer-motion';

const ease = [0.22, 1, 0.36, 1];

export function RootTransition() {
  const location = useLocation();
  const outlet = useOutlet();
  const group = isAppPath(location.pathname) ? 'app' : location.pathname;

  return (
    <motion.div
      key={group}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease }}
      className="min-h-screen"
    >
      {outlet}
    </motion.div>
  );
}

export function AnimatedOutlet() {
  const location = useLocation();
  const outlet = useOutlet();

  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease }}
    >
      {outlet}
    </motion.div>
  );
}

function isAppPath(pathname) {
  return (
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/projects') ||
    pathname.startsWith('/tasks') ||
    pathname.startsWith('/admin')
  );
}