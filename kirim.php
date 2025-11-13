<?php
header('Content-Type: application/json');

// Enable error reporting for debugging (disable in production)
error_reporting(E_ALL);
ini_set('display_errors', 0);

// Function to sanitize input
function sanitize_input($data) {
    $data = trim($data);
    $data = stripslashes($data);
    $data = htmlspecialchars($data, ENT_QUOTES, 'UTF-8');
    return $data;
}

// Check if request method is POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode([
        'success' => false,
        'message' => 'Method not allowed'
    ]);
    exit;
}

// Get and sanitize input
$nama = isset($_POST['nama']) ? sanitize_input($_POST['nama']) : 'Anonim';
$pesan = isset($_POST['pesan']) ? sanitize_input($_POST['pesan']) : '';

// Validation
if (empty($pesan)) {
    echo json_encode([
        'success' => false,
        'message' => 'Pesan tidak boleh kosong!'
    ]);
    exit;
}

if (strlen($pesan) < 5) {
    echo json_encode([
        'success' => false,
        'message' => 'Pesan terlalu pendek! Minimal 5 karakter.'
    ]);
    exit;
}

if (strlen($pesan) > 500) {
    echo json_encode([
        'success' => false,
        'message' => 'Pesan terlalu panjang! Maksimal 500 karakter.'
    ]);
    exit;
}

// Prepare data
$timestamp = date('Y-m-d H:i:s');
$ip_address = $_SERVER['REMOTE_ADDR'] ?? 'Unknown';

// Create data array
$data = [
    'nama' => $nama,
    'pesan' => $pesan,
    'timestamp' => $timestamp,
    'ip_address' => $ip_address
];

// Save to file (you can modify this to save to database)
$filename = 'pesan_anonim.txt';
$message_text = "==========================================\n";
$message_text .= "Nama: " . $data['nama'] . "\n";
$message_text .= "Pesan: " . $data['pesan'] . "\n";
$message_text .= "Waktu: " . $data['timestamp'] . "\n";
$message_text .= "IP: " . $data['ip_address'] . "\n";
$message_text .= "==========================================\n\n";

// Try to save the message
try {
    $result = file_put_contents($filename, $message_text, FILE_APPEND | LOCK_EX);
    
    if ($result === false) {
        throw new Exception('Gagal menyimpan pesan');
    }
    
    // Success response
    echo json_encode([
        'success' => true,
        'message' => 'Pesan berhasil dikirim!',
        'data' => [
            'nama' => $data['nama'],
            'timestamp' => $data['timestamp']
        ]
    ]);
    
} catch (Exception $e) {
    // Error response
    echo json_encode([
        'success' => false,
        'message' => 'Terjadi kesalahan saat menyimpan pesan: ' . $e->getMessage()
    ]);
}

// Optional: Save to JSON file for easier processing
$json_filename = 'pesan_anonim.json';
$messages = [];

// Load existing messages
if (file_exists($json_filename)) {
    $json_content = file_get_contents($json_filename);
    $messages = json_decode($json_content, true) ?? [];
}

// Add new message
$messages[] = $data;

// Save updated messages
file_put_contents($json_filename, json_encode($messages, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
?>
