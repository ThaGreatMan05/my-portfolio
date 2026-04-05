<?php

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Access-Control-Allow-Headers, Content-Type');

if ($_SERVER['REQUEST_METHOD'] ==='OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method Not Allowed']);
    exit();
}

$config = [
    'recipent_email' => 'ubahgreat0@gmail.com',
    'subject_prefix' => '[Contact Form] ',
    'max_message_length' => 2000,
    'min_message_length' => 20,
    'rate_limit' => true,
    'rate_limit_requests' => 5,
    
];


function checkRateLimit($ip){
    global $config;
    if (!$config['rate_limit']) return true;

    $rateLimitFile = __DIR__.'/rate_limit/'. md5($ip).'.json';
    $rateLimitDir = dirname($rateLimitFile);

    if(!is_dir($rateLimitDir)){
        mkdir($rateLimitDir, 0755, true);
    }       
}
 $now =time();
 $hourAgo = $now - 3600;

 $request =[];

 if(file_exists($rateLimitFile)){
    $data = json_decode(file_get_contents($rateLimitFile), true);

    $request = array_filter($data, function($timestamp) use ($hourAgo){
        return $timestamp > $hourAgo;
    }); 
 }
    if(count($request) >= $config['rate_limit_requests']){
        return false;
    }

    $request[] = $now;
    file_put_contents($rateLimitFile, json_encode(array_values($request)));
    return true;

    function isValidEmail($email){
        return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
    }

    function sanitizeInput($data){
        $data = trim($data);
        $data = stripslashes($data);
        $data = htmlspecialchars($data, ENT_QUOTES, 'UTF-8');
        return $data;
    }

    function sendContactEmail($data){
        global $config;

        $to = $config['recipent_email'];
        $subject = $config['subject_prefix'] . sanitizeInput($data['subject']);
        $headers = "From: " . sanitizeInput($data['email']) . "\r\n";
   	    $headers .= "Reply-To: " . sanitizeInput($data['email']) . "\r\n";
   	    $headers .= "X-Mailer: PHP/" . phpversion() . "\r\n";
   	    $headers .= "MIME-Version: 1.0\r\n";
   	    $headers .= "Content-Type: text/html; charset=UTF-8\r\n";
   
   	    
   	    $message = "<!DOCTYPE html>
   	    <html>
   	    <head>
   	        <style>
   	            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
   	            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
   	            .header { background: linear-gradient(135deg, #6366f1, #06b6d4); color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
   	            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
   	            .field { margin-bottom: 20px; }
   	            .field-label { font-weight: bold; color: #6366f1; margin-bottom: 5px; }
   	            .field-value { background: white; padding: 15px; border-radius: 8px; border-left: 4px solid #6366f1; }
   	            .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 12px; }
   	        </style>
   	    </head>
   	    <body>
   	        <div class='container'>
   	            <div class='header'>
   	                <h1>📧 New Contact Form Message</h1>
   	            </div>
   	            <div class='content'>
   	                <div class='field'>
   	                    <div class='field-label'>From:</div>
   	                    <div class='field-value'>" . sanitizeInput($data['name']) . " &lt;" . sanitizeInput($data['email']) . "&gt;</div>
   	                </div>
   	                <div class='field'>
   	                    <div class='field-label'>Subject:</div>
   	                    <div class='field-value'>" . sanitizeInput($data['subject']) . "</div>
   	                </div>
   	                <div class='field'>
   	                    <div class='field-label'>Message:</div>
   	                    <div class='field-value'>" . nl2br(sanitizeInput($data['message'])) . "</div>
   	                </div>
   	                <div class='field'>
   	                    <div class='field-label'>Sent from:</div>
   	                    <div class='field-value'>" . $_SERVER['HTTP_HOST'] . "</div>
   	                </div>
   	            </div>
   	            <div class='footer'>
   	                <p>This message was sent from your portfolio website contact form.</p>
   	                <p>IP Address: " . $_SERVER['REMOTE_ADDR'] . " | Time: " . date('Y-m-d H:i:s') . "</p>
   	            </div>
   	        </div>
   	    </body>
   	    </html>";
 	    
   	    return mail($to, $subject, $message, $headers);

    }

    function saveToDatabase($data){
        include 'db.php';

        $stmt = $conn->prepare("INSERT INTO contacts (name, email, subject, message) VALUES (?, ?, ?, ?)");
        $stmt->bind_param("ssss", $data['name'], $data['email'], $data['subject'], $data['message']);

        $stmt->close();
    $conn->close();
}