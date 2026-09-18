import { Link } from 'react-router-dom';
import { Activity } from 'lucide-react';

export default function Logo({ compact = false }) {
  return (
    <Link to="/" className="flex items-center gap-2 font-bold tracking-tight text-lg">
      <span className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
        <Activity size={18} strokeWidth={2.5} />
      </span>
      {!compact && (
        <span>
          pulse<span className="text-success">.</span>
        </span>
      )}
    </Link>
  );
}
