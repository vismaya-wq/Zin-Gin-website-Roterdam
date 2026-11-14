import type { Reservation } from './ops';

/** Demo rows for admin calendar/list — tagged so they can be removed safely. */
export function buildDemoReservations(now = new Date()): Reservation[] {
  const day = (offset: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() + offset);
    return d.toISOString().slice(0, 10);
  };
  const created = now.toISOString();
  const base = {
    phone: '+31600000000',
    email: 'demo@zinandgin.nl',
    roomNumber: '',
    remarks: 'DEMO — safe to delete. Sample booking for admin preview.',
    createdAt: created,
    confirmedBy: '',
    confirmedAt: '',
    internalNote: '',
    alternativeTime: '',
    alternativeSeating: '',
  };

  return [
    { id: 'demo-1', name: 'Priya Mehta (demo)', guests: 2, date: day(0), diningSession: 'dinner', time: '18:30', seating: 'window', status: 'pending', ...base },
    { id: 'demo-2', name: 'Jan de Vries (demo)', guests: 4, date: day(0), diningSession: 'dinner', time: '19:00', seating: 'main', status: 'confirmed', ...base, confirmedBy: 'Demo', confirmedAt: created },
    { id: 'demo-3', name: 'Sara Khan (demo)', guests: 3, date: day(1), diningSession: 'dinner', time: '17:30', seating: 'quiet', status: 'pending', ...base },
    { id: 'demo-4', name: 'Hotel Guest 512 (demo)', guests: 2, date: day(1), diningSession: 'breakfast', time: '08:30', seating: 'none', status: 'confirmed', ...base, roomNumber: '512', confirmedBy: 'Demo', confirmedAt: created },
    { id: 'demo-5', name: 'Tom & Friends (demo)', guests: 6, date: day(2), diningSession: 'dinner', time: '20:00', seating: 'group', status: 'pending', ...base },
    { id: 'demo-6', name: 'Anjali Rao (demo)', guests: 2, date: day(3), diningSession: 'dinner', time: '19:30', seating: 'window', status: 'confirmed', ...base, confirmedBy: 'Demo', confirmedAt: created },
    { id: 'demo-7', name: 'Rotterdam Lunch Club (demo)', guests: 5, date: day(4), diningSession: 'dinner', time: '18:00', seating: 'group', status: 'pending', ...base },
    { id: 'demo-8', name: 'Maya Patel (demo)', guests: 2, date: day(5), diningSession: 'dinner', time: '21:00', seating: 'main', status: 'pending', ...base },
    { id: 'demo-9', name: 'Weekend brunch pair (demo)', guests: 2, date: day(6), diningSession: 'breakfast', time: '09:00', seating: 'window', status: 'pending', ...base },
    { id: 'demo-10', name: 'Corporate table (demo)', guests: 8, date: day(7), diningSession: 'dinner', time: '19:00', seating: 'group', status: 'confirmed', ...base, confirmedBy: 'Demo', confirmedAt: created },
  ];
}