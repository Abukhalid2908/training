<?php
require 'config.php';

// Read SQL file
$sql_content = file_get_contents(__DIR__ . '/../database_v2.sql');

if (!$sql_content) {
    die("Error reading database_v2.sql");
}

// Split logic is tricky for complex SQL with delimiters/Procedures.
// But for simple statements we can just run them one by one if we split by semicolon carefully,
// OR use multi_query.

if ($conn->multi_query($sql_content)) {
    do {
        if ($result = $conn->store_result()) {
            $result->free();
        }
    } while ($conn->next_result());
    echo "Database V2 updated successfully.";
}
else {
    echo "Error updating database: " . $conn->error;
}

$conn->close();
?>
