<?php
require 'config.php';

// Read SQL file
$sql = file_get_contents(__DIR__ . '/../database.sql');

if (!$sql) {
    die("Error reading database.sql");
}

// Execute multi query
if ($conn->multi_query($sql)) {
    do {
        // Store first result set
        if ($result = $conn->store_result()) {
            $result->free();
        }
    // Check for more results
    } while ($conn->next_result());
    echo "Database and tables created successfully.";
}
else {
    echo "Error creating table: " . $conn->error;
}

$conn->close();
?>
