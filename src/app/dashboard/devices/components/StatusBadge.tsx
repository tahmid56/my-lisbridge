// app/dashboard/devices/components/StatusBadge.tsx
import { DeviceStatus } from '@/lib/store';

export function StatusBadge({ status }: { status: DeviceStatus }) {
  const isOnline = status === 'online';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
        isOnline
          ? 'bg-green-100 text-green-800'
          : 'bg-red-100 text-red-800'
      }`}
    >
      <span
        className={`w-2 h-2 rounded-full ${
          isOnline ? 'bg-green-600' : 'bg-red-600'
        }`}
      />
      {status.toUpperCase()}
    </span>
  );
}