<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type");

require 'config.php';

// Get user_id and role from query params (In a real app, use Session/Token)
// For this simple implementation, we'll pass them from frontend
$user_id = $_GET['user_id'] ?? 0;
$role = $_GET['role'] ?? 'user';

if ($role === 'admin') {
    // Admin sees ALL data
    $sql = "SELECT t.*, u.full_name as submitter_name FROM training_submissions t LEFT JOIN users u ON t.user_id = u.id ORDER BY t.created_at DESC";
    $stmt = $conn->prepare($sql);
}
else {
    // User sees ONLY their data
    $sql = "SELECT * FROM training_submissions WHERE user_id = ? ORDER BY created_at DESC";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $user_id);
}

$stmt->execute();
$result = $stmt->get_result();

$data = [];
while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}

echo json_encode($data);

$stmt->close();
$conn->close();
?>
