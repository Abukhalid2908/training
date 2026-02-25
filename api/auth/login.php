<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

require '../config.php';

$data = json_decode(file_get_contents("php://input"));

if (isset($data->username) && isset($data->password)) {
    $username = $data->username;
    $password = $data->password;

    $stmt = $conn->prepare("SELECT id, username, password, full_name, role FROM users WHERE username = ?");
    $stmt->bind_param("s", $username);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows > 0) {
        $user = $result->fetch_assoc();
        if (password_verify($password, $user['password'])) {
            // Success
            unset($user['password']); // Do not return password hash
            echo json_encode(["success" => true, "message" => "Login successful", "user" => $user]);
        }
        else {
            echo json_encode(["success" => false, "message" => "Invalid password"]);
        }
    }
    else {
        echo json_encode(["success" => false, "message" => "User not found"]);
    }

    $stmt->close();
}
else {
    echo json_encode(["success" => false, "message" => "Invalid input"]);
}
$conn->close();
?>
