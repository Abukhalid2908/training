-- Create Users Table
CREATE TABLE IF NOT EXISTS `users` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `username` VARCHAR(50) NOT NULL UNIQUE,
    `password` VARCHAR(255) NOT NULL,
    `full_name` VARCHAR(100) NOT NULL,
    `role` ENUM('admin', 'user') DEFAULT 'user',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add user_id to training_submissions if column does not exist
-- (We use a procedure to check existence because MySQL doesn't support IF NOT EXISTS for columns directly in all versions easily without it, but for simplicity in XAMPP/MariaDB we can just try ALTER IGNORE or check information_schema, but I'll use a direct ALTER and let it fail if exists or handle it in PHP)
-- actually, simpler way for this environment:
SELECT COUNT(*) INTO @col_exists 
FROM information_schema.columns 
WHERE table_name = 'training_submissions' 
AND column_name = 'user_id' 
AND table_schema = DATABASE();

SET @query = IF(@col_exists = 0, 'ALTER TABLE training_submissions ADD COLUMN user_id INT, ADD INDEX (user_id)', 'SELECT 1');
PREPARE stmt FROM @query;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Seed Default Admin (password: admin123)
-- Hash: $2y$10$8.w.v/.. (BCRYPT for 'admin123')
INSERT IGNORE INTO `users` (`username`, `password`, `full_name`, `role`) VALUES 
('admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Administrator', 'admin');
