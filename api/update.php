<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

require 'config.php';

// Reuse submit logic but with UPDATE query
$target_dir = "../uploads/";

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $id = $_POST['id'] ?? 0;

    // Check if ID exists
    if (!$id) {
        echo json_encode(["success" => false, "message" => "ID required"]);
        exit;
    }

    $full_name = $_POST['full_name'] ?? '';
    // ... all fields ...
    $email = $_POST['email'] ?? '';
    $division = $_POST['division'] ?? '';
    $department = $_POST['department'] ?? '';
    $training_type = $_POST['training_type'] ?? '';
    $competency_type = $_POST['competency_type'] ?? '';
    $training_title = $_POST['training_title'] ?? '';
    $organizer = $_POST['organizer'] ?? '';
    $start_date = $_POST['start_date'] ?? '';
    $end_date = $_POST['end_date'] ?? '';
    $duration_hours = $_POST['duration_hours'] ?? 0;

    $certificate_path = $_POST['existing_certificate_path'] ?? '';

    // File Upload Handling (Only if new file is uploaded)
    if (isset($_FILES["certificate"]) && $_FILES["certificate"]["error"] == 0) {
        $file_name = basename($_FILES["certificate"]["name"]);
        $file_ext = strtolower(pathinfo($file_name, PATHINFO_EXTENSION));
        $new_file_name = uniqid() . "." . $file_ext;
        $target_file = $target_dir . $new_file_name;

        if (move_uploaded_file($_FILES["certificate"]["tmp_name"], $target_file)) {
            $certificate_path = "uploads/" . $new_file_name;
        }
    }

    $sql = "UPDATE training_submissions SET full_name=?, email=?, division=?, department=?, training_type=?, competency_type=?, training_title=?, organizer=?, start_date=?, end_date=?, duration_hours=?, certificate_path=? WHERE id=?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ssssssssssisi", $full_name, $email, $division, $department, $training_type, $competency_type, $training_title, $organizer, $start_date, $end_date, $duration_hours, $certificate_path, $id);

    if ($stmt->execute()) {
        echo json_encode(["success" => true, "message" => "Update successful!"]);
    }
    else {
        echo json_encode(["success" => false, "message" => "Database error: " . $stmt->error]);
    }

    $stmt->close();
    $conn->close();
}
?>
