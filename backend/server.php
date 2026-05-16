<?php

/**
 * Laravel Custom Server Router untuk PHP Built-in Server
 *
 * File ini digunakan ketika menjalankan: php -S localhost:8000 -t public server.php
 *
 * Fungsi utama: intercept request ke /storage/ dan serve file
 * langsung dari storage/app/public/ — karena public/storage/ adalah
 * folder kosong (bukan symlink).
 */

$uri = urldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));

// Handle /storage/{path} — serve file langsung dari storage/app/public/
if (preg_match('#^/storage/(.+)$#', $uri, $matches)) {
    $filePath = $matches[1];

    // Keamanan: cegah directory traversal
    $filePath = str_replace(['..', "\0"], '', $filePath);
    $filePath = ltrim($filePath, '/');

    $basePath = __DIR__ . '/storage/app/public';
    $fullPath = realpath($basePath . '/' . $filePath);

    if ($fullPath && is_file($fullPath) && str_starts_with($fullPath, realpath($basePath))) {
        $ext = strtolower(pathinfo($fullPath, PATHINFO_EXTENSION));
        $mimeMap = [
            'jpg'  => 'image/jpeg',
            'jpeg' => 'image/jpeg',
            'png'  => 'image/png',
            'webp' => 'image/webp',
            'gif'  => 'image/gif',
            'svg'  => 'image/svg+xml',
            'pdf'  => 'application/pdf',
        ];
        header('Content-Type: ' . ($mimeMap[$ext] ?? 'application/octet-stream'));
        header('Content-Length: ' . filesize($fullPath));
        header('Cache-Control: public, max-age=604800');
        header('Access-Control-Allow-Origin: *');
        readfile($fullPath);
        return true;
    }

    http_response_code(404);
    return true;
}

// Jika file statis ada di public/, serve langsung
if ($uri !== '/' && file_exists(__DIR__ . '/public' . $uri)) {
    return false;
}

// Semua request lain → forward ke Laravel (index.php)
require_once __DIR__ . '/public/index.php';
