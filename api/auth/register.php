<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

require '../config.php';

$data = json_decode(file_get_contents("php://input"));

if (isset($data->username) && isset($data->password) && isset($data->full_name) && isset($data->department) && isset($data->email)) {
    $username = $data->username;
    $password = password_hash($data->password, PASSWORD_BCRYPT);
    $full_name = $data->full_name;
    $department = $data->department;
    $email = $data->email;
    $role = 'user'; // Default role

    // Check if username already exists
    $check = $conn->prepare("SELECT id FROM users WHERE username = ?");
    $check->bind_param("s", $username);
    $check->execute();
    if ($check->get_result()->num_rows > 0) {
        echo json_encode(["success" => false, "message" => "Username already taken"]);
        exit;
    }

    $stmt = $conn->prepare("INSERT INTO users (username, password, full_name, department, email, role) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("ssssss", $username, $password, $full_name, $department, $email, $role);

    if ($stmt->execute()) {
        echo json_encode(["success" => true, "message" => "Registration successful"]);
    }
    else {
        echo json_encode(["success" => false, "message" => "Registration failed: " . $stmt->error]);
    }

    $stmt->close();
}
else {
    echo json_encode(["success" => false, "message" => "Missing required fields"]);
}
$conn->close();
?>
