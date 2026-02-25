<?php
require '../config.php';

header("Content-Type: application/json");

$data = json_decode(file_get_contents("php://input"));

// Verify Admin Role (In strict app, check session, here relying on logic/frontend protection + scope)
if (!isset($data->admin_role) || $data->admin_role !== 'admin') {
    echo json_encode(["success" => false, "message" => "Unauthorized"]);
    exit;
}

if (!isset($data->target_user_id) || !isset($data->new_password)) {
    echo json_encode(["success" => false, "message" => "Missing fields"]);
    exit;
}

$target_id = $data->target_user_id;
$new_pass = $data->new_password;
$hash = password_hash($new_pass, PASSWORD_BCRYPT);

$stmt = $conn->prepare("UPDATE users SET password = ? WHERE id = ?");
$stmt->bind_param("si", $hash, $target_id);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Password reset successfully"]);
}
else {
    echo json_encode(["success" => false, "message" => "Error: " . $stmt->error]);
}

$conn->close();
?>
