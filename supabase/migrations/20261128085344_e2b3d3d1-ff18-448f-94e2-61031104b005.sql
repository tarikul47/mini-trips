GRANT SELECT, UPDATE ON TABLE public.profiles TO authenticated;
GRANT ALL PRIVILEGES ON TABLE public.profiles TO service_role;
GRANT SELECT, INSERT, DELETE ON TABLE public.bookings TO authenticated;
GRANT ALL PRIVILEGES ON TABLE public.bookings TO service_role;