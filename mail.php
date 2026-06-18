<?php
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo 'Method not allowed.';
    exit;
}

function field_value($key) {
    return trim(filter_input(INPUT_POST, $key, FILTER_SANITIZE_SPECIAL_CHARS) ?? '');
}

$required = ['booking_type', 'name', 'email', 'age', 'gender', 'concern', 'occupation', 'whatsapp', 'session_option', 'preferred_date', 'consent'];
foreach ($required as $field) {
    if (field_value($field) === '') {
        http_response_code(422);
        echo 'Please complete the required fields.';
        exit;
    }
}

$email = filter_input(INPUT_POST, 'email', FILTER_VALIDATE_EMAIL);
if (!$email) {
    http_response_code(422);
    echo 'Please enter a valid email address.';
    exit;
}

$to = 'your-email@example.com';
$subject = 'New Serene Saath booking request';

$labels = [
    'booking_type' => 'Booking type',
    'name' => 'Name',
    'email' => 'Email',
    'age' => 'Age',
    'gender' => 'Gender',
    'concern' => 'Concern',
    'occupation' => 'Occupation',
    'whatsapp' => 'WhatsApp',
    'session_option' => 'Session option',
    'preferred_date' => 'Preferred date',
    'time_slot_1' => 'Time slot 1',
    'time_slot_2' => 'Time slot 2',
    'time_slot_3' => 'Time slot 3',
    'session_count' => 'Sessions / package',
    'payment_method' => 'Payment method',
    'emergency_name' => 'Emergency contact name',
    'emergency_relation' => 'Emergency contact relation',
    'emergency_phone' => 'Emergency contact phone',
];

$message = "New booking request from Serene Saath website:\n\n";
foreach ($labels as $key => $label) {
    $value = field_value($key);
    if ($value !== '') {
        $message .= $label . ': ' . $value . "\n";
    }
}

$headers = [
    'From: Serene Saath Website <no-reply@serenesaath.com>',
    'Reply-To: ' . field_value('name') . ' <' . $email . '>',
    'Content-Type: text/plain; charset=UTF-8',
];

if (mail($to, $subject, $message, implode("\r\n", $headers))) {
    echo 'Thank you. Your booking request has been received.';
    exit;
}

http_response_code(500);
echo 'The form is ready, but email delivery is not configured on this server.';
