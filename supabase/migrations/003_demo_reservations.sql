-- Demo reservations for admin calendar/list preview (safe to re-run).
-- Removes prior demo rows, then inserts samples across today + 7 days.

DELETE FROM public.reservations
WHERE remarks LIKE 'DEMO —%' OR guest_name LIKE '%(demo)%';

INSERT INTO public.reservations (
  guest_name, phone, email, room_number, guest_count,
  booking_date, meal_session, booking_time, seating_preference, remarks, status
)
VALUES
  ('Priya Mehta (demo)', '+31612345001', 'demo1@zinandgin.nl', NULL, 2, CURRENT_DATE, 'dinner', '18:30', 'window', 'DEMO — safe to delete', 'pending'),
  ('Jan de Vries (demo)', '+31612345002', 'demo2@zinandgin.nl', NULL, 4, CURRENT_DATE, 'dinner', '19:00', 'main', 'DEMO — safe to delete', 'confirmed'),
  ('Sara Khan (demo)', '+31612345003', 'demo3@zinandgin.nl', NULL, 3, CURRENT_DATE + 1, 'dinner', '17:30', 'quiet', 'DEMO — safe to delete', 'pending'),
  ('Hotel Guest 512 (demo)', '+31612345004', 'demo4@zinandgin.nl', '512', 2, CURRENT_DATE + 1, 'breakfast', '08:30', 'none', 'DEMO — safe to delete', 'confirmed'),
  ('Tom & Friends (demo)', '+31612345005', 'demo5@zinandgin.nl', NULL, 6, CURRENT_DATE + 2, 'dinner', '20:00', 'group', 'DEMO — safe to delete', 'pending'),
  ('Anjali Rao (demo)', '+31612345006', 'demo6@zinandgin.nl', NULL, 2, CURRENT_DATE + 3, 'dinner', '19:30', 'window', 'DEMO — safe to delete', 'confirmed'),
  ('Rotterdam Lunch Club (demo)', '+31612345007', 'demo7@zinandgin.nl', NULL, 5, CURRENT_DATE + 4, 'dinner', '18:00', 'group', 'DEMO — safe to delete', 'pending'),
  ('Maya Patel (demo)', '+31612345008', 'demo8@zinandgin.nl', NULL, 2, CURRENT_DATE + 5, 'dinner', '21:00', 'main', 'DEMO — safe to delete', 'pending'),
  ('Weekend brunch pair (demo)', '+31612345009', 'demo9@zinandgin.nl', NULL, 2, CURRENT_DATE + 6, 'breakfast', '09:00', 'window', 'DEMO — safe to delete', 'pending'),
  ('Corporate table (demo)', '+31612345010', 'demo10@zinandgin.nl', NULL, 8, CURRENT_DATE + 7, 'dinner', '19:00', 'group', 'DEMO — safe to delete', 'confirmed');