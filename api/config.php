<?php
// Database configuration
// XAMPP default settings: host=localhost, user=root, password='', db name needs to be created
$host = 'localhost';
$username = 'root';
$password = '';
$database = 'befa_training_db';

$conn = new mysqli($host, $username, $password);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Create database if not exists
$sql = "CREATE DATABASE IF NOT EXISTS $database";
if ($conn->query($sql) === TRUE) {
    $conn->select_db($database);
} else {
    die("Error creating database: " . $conn->error);
}
?>
