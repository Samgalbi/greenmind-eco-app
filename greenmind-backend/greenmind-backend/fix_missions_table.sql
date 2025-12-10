-- Fix missions table: Remove progress column (it belongs to user_missions, not missions)
-- Run this SQL in phpMyAdmin or your MySQL client

-- Step 1: Check if the column exists
-- SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
-- WHERE TABLE_SCHEMA = 'samardb' AND TABLE_NAME = 'missions' AND COLUMN_NAME = 'progress';

-- Step 2: Remove the progress column from missions table
-- For MySQL 5.7 and earlier:
ALTER TABLE missions DROP COLUMN progress;

-- For MySQL 8.0+ (if the above doesn't work):
-- ALTER TABLE missions DROP COLUMN IF EXISTS progress;

-- After running this, remove the temporary progress field from Mission.java model
