<?php
require 'config.php';

// Add email column to users table if it doesn't exist
$sql = "ALTER TABLE users ADD COLUMN email VARCHAR(100) DEFAULT NULL AFTER full_name";

if ($conn->query($sql) === TRUE) {
    echo "Column 'email' added successfully to 'users' table.\n";
}
else {
    echo "Error adding column: " . $conn->error . "\n";
}

$conn->close();
?>
