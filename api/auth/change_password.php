<?php
require '../config.php';

header("Content-Type: application/json");

$data = json_decode(file_get_contents("php://input"));

if (!isset($data->user_id) || !isset($data->old_password) || !isset($data->new_password)) {
    echo json_encode(["success" => false, "message" => "Missing required fields"]);
    exit;
}

$user_id = $data->user_id;
$old_password = $data->old_password;
$new_password = $data->new_password;

// 1. Verify Old Password
$stmt = $conn->prepare("SELECT password FROM users WHERE id = ?");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();
$user = $result->fetch_assoc();

if (!$user || !password_verify($old_password, $user['password'])) {
    echo json_encode(["success" => false, "message" => "Incorrect old password"]);
    exit;
}

// 2. Update to New Password
$new_hash = password_hash($new_password, PASSWORD_BCRYPT);
$update_stmt = $conn->prepare("UPDATE users SET password = ? WHERE id = ?");
$update_stmt->bind_param("si", $new_hash, $user_id);

if ($update_stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Password updated successfully"]);
}
else {
    echo json_encode(["success" => false, "message" => "Error updating password: " . $conn->error]);
}

$conn->close();
?>
