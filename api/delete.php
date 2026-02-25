<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

require 'config.php';

$data = json_decode(file_get_contents("php://input"));

if (isset($data->id) && isset($data->role)) {
    $id = $data->id;
    $role = $data->role;

    // Only Admin can delete (for now)
    if ($role === 'admin') {
        // Optional: Delete file from storage first
        $result = $conn->query("SELECT certificate_path FROM training_submissions WHERE id=$id");
        if ($row = $result->fetch_assoc()) {
            $file_path = "../" . $row['certificate_path'];
            if (file_exists($file_path)) {
                unlink($file_path);
            }
        }

        $stmt = $conn->prepare("DELETE FROM training_submissions WHERE id = ?");
        $stmt->bind_param("i", $id);

        if ($stmt->execute()) {
            echo json_encode(["success" => true, "message" => "Deleted successfully"]);
        }
        else {
            echo json_encode(["success" => false, "message" => "Delete failed: " . $stmt->error]);
        }
        $stmt->close();
    }
    else {
        echo json_encode(["success" => false, "message" => "Unauthorized"]);
    }
}
else {
    echo json_encode(["success" => false, "message" => "Invalid input"]);
}
$conn->close();
?>
