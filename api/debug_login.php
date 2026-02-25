<?php
require 'config.php';

$username = 'admin';
$password = 'admin123';
$hash = password_hash($password, PASSWORD_BCRYPT);

echo "Generated Hash for '$password': " . $hash . "\n";

// Update the admin password in DB
$stmt = $conn->prepare("UPDATE users SET password = ? WHERE username = ?");
$stmt->bind_param("ss", $hash, $username);

if ($stmt->execute()) {
    echo "Admin password updated successfully to '$password'.\n";
}
else {
    echo "Error updating password: " . $stmt->error . "\n";
}

// Verify it works
$result = $conn->query("SELECT * FROM users WHERE username = 'admin'");
$user = $result->fetch_assoc();

if (password_verify($password, $user['password'])) {
    echo "VERIFICATION SUCCESS: Login should work now.";
}
else {
    echo "VERIFICATION FAILED: Something is wrong.";
}

$conn->close();
?>
