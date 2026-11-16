-- 1. Pastikan user sudah terdaftar di auth.users (jalankan setelah daftar di web)

-- 2. Jalankan ini untuk meng-approve user tertentu:
DO $$
DECLARE
    target_email TEXT := 'YOUR_EMAIL_HERE'; -- GANTI DENGAN EMAIL ANDA
BEGIN
    UPDATE public.admin_profiles
    SET status = 'approved',
        updated_at = NOW()
    WHERE email = target_email;

    IF NOT FOUND THEN
        RAISE NOTICE 'Email % tidak ditemukan di admin_profiles', target_email;
    ELSE
        RAISE NOTICE 'Status untuk % telah diubah menjadi approved', target_email;
    END IF;
END $$;
