<?php
require 'config.php';

// Add department column to users table if it doesn't exist
$sql = "ALTER TABLE users ADD COLUMN department VARCHAR(100) DEFAULT NULL AFTER full_name";

if ($conn->query($sql) === TRUE) {
    echo "Column 'department' added successfully to 'users' table.\n";
}
else {
    echo "Error adding column: " . $conn->error . "\n";
}

$conn->close();
?>
