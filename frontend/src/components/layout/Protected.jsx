import { Navigate } from 'react-router-dom';
import { usePulseStore } from '@/store/usePulseStore';

export default function Protected({ children }) {
  const { user } = usePulseStore();
  return user ? children : <Navigate to="/login" replace />;
}
