import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const spring = { type: 'spring', stiffness: 420, damping: 20 };

export function LiftButton({ className = '', children, ...props }) {
  return (
    <motion.button
      whileHover={{ y: -4, scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      transition={spring}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
}

export function LiftLink({ to, className = '', children, ...props }) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      transition={spring}
      className="inline-flex"
    >
      <Link to={to} className={className} {...props}>
        {children}
      </Link>
    </motion.div>
  );
}

export function LiftAnchor({ href, className = '', children, ...props }) {
  return (
    <motion.a
      href={href}
      whileHover={{ y: -4, scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      transition={spring}
      className={className}
      {...props}
    >
      {children}
    </motion.a>
  );
}