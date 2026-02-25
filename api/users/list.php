<?php
require '../config.php';

header("Content-Type: application/json");

// Simple check if role is passed as param (in production use session/token)
if (!isset($_GET['role']) || $_GET['role'] !== 'admin') {
    echo json_encode(["success" => false, "message" => "Unauthorized"]);
    exit;
}

$sql = "SELECT id, username, full_name, email, department, role, created_at FROM users ORDER BY full_name ASC";
$result = $conn->query($sql);

$users = [];
while ($row = $result->fetch_assoc()) {
    $users[] = $row;
}

echo json_encode($users);
$conn->close();
?>
