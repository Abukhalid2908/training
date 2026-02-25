<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

require 'config.php';

// Create uploads directory if not exists
$target_dir = "../uploads/";
if (!file_exists($target_dir)) {
    mkdir($target_dir, 0777, true);
}

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $full_name = $_POST['full_name'] ?? '';
    // ... (other fields remain same)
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

    // NEW: User ID from frontend
    $user_id = $_POST['user_id'] ?? NULL;

    $certificate_path = "";

    // File Upload Handling
    if (isset($_FILES["certificate"]) && $_FILES["certificate"]["error"] == 0) {
        $file_name = basename($_FILES["certificate"]["name"]);
        $file_ext = strtolower(pathinfo($file_name, PATHINFO_EXTENSION));
        $new_file_name = uniqid() . "." . $file_ext;
        $target_file = $target_dir . $new_file_name;

        if (move_uploaded_file($_FILES["certificate"]["tmp_name"], $target_file)) {
            $certificate_path = "uploads/" . $new_file_name;
        }
        else {
            echo json_encode(["success" => false, "message" => "Error uploading file."]);
            exit;
        }
    }

    // Insert into Database (Added user_id)
    $stmt = $conn->prepare("INSERT INTO training_submissions (full_name, email, division, department, training_type, competency_type, training_title, organizer, start_date, end_date, duration_hours, certificate_path, user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("ssssssssssisi", $full_name, $email, $division, $department, $training_type, $competency_type, $training_title, $organizer, $start_date, $end_date, $duration_hours, $certificate_path, $user_id);

    if ($stmt->execute()) {
        echo json_encode(["success" => true, "message" => "Submission successful!"]);
    }
    else {
        echo json_encode(["success" => false, "message" => "Database error: " . $stmt->error]);
    }

    $stmt->close();
    $conn->close();
}
?>
