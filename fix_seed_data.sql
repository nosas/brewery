-- Check current state
SELECT 'Beans with NULL user_id:' as check_type, COUNT(*) as count FROM beans WHERE user_id IS NULL
UNION ALL
SELECT 'Templates with NULL user_id:', COUNT(*) FROM templates WHERE user_id IS NULL
UNION ALL
SELECT 'Brews with NULL user_id:', COUNT(*) FROM brews WHERE user_id IS NULL;

-- Show admin user
SELECT 'Admin user:' as info, id, email FROM auth.users WHERE email = 'admin@brewery.local';

-- Fix: Assign all existing data to admin user
UPDATE beans
SET user_id = (SELECT id FROM auth.users WHERE email = 'admin@brewery.local')
WHERE user_id IS NULL;

UPDATE templates
SET user_id = (SELECT id FROM auth.users WHERE email = 'admin@brewery.local')
WHERE user_id IS NULL;

UPDATE brews
SET user_id = (SELECT id FROM auth.users WHERE email = 'admin@brewery.local')
WHERE user_id IS NULL;

UPDATE brew_images
SET user_id = (SELECT id FROM auth.users WHERE email = 'admin@brewery.local')
WHERE user_id IS NULL;

-- Verify fix
SELECT 'After fix - Beans:' as check_type, COUNT(*) as count FROM beans WHERE user_id IS NOT NULL
UNION ALL
SELECT 'After fix - Templates:', COUNT(*) FROM templates WHERE user_id IS NOT NULL
UNION ALL
SELECT 'After fix - Brews:', COUNT(*) FROM brews WHERE user_id IS NOT NULL;
