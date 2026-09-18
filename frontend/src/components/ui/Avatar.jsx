import { cx } from '@/lib/utils';

export function Avatar({ user, size = 'sm' }) {
  return (
    <img
      className={cx(
        'rounded-full object-cover border-2 border-panel',
        size === 'lg' ? 'w-12 h-12' : 'w-7 h-7'
      )}
      src={user?.avatar_url}
      alt={user?.name || 'User'}
      title={user?.name}
    />
  );
}

export function AvatarStack({ people = [], max = 3 }) {
  return (
    <div className="flex -space-x-2">
      {people.slice(0, max).map((p) => (
        <Avatar key={p.id} user={p} />
      ))}
      {people.length > max && (
        <span className="w-7 h-7 rounded-full bg-nested border-2 border-panel text-[10px] flex items-center justify-center font-semibold">
          +{people.length - max}
        </span>
      )}
    </div>
  );
}
