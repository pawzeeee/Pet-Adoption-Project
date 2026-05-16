<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    // Mencoba rute React index dengan jalur berlapis agar Root URL aman
    $paths = [
        public_path('index.html'),
        base_path('index.html'),
        base_path('public/index.html'),
    ];

    if (isset($_SERVER['DOCUMENT_ROOT'])) {
        $paths[] = rtrim($_SERVER['DOCUMENT_ROOT'], '/') . '/index.html';
    }
    if (isset($_SERVER['SCRIPT_FILENAME'])) {
        $paths[] = rtrim(dirname($_SERVER['SCRIPT_FILENAME']), '/') . '/index.html';
    }
    $paths[] = realpath(base_path('../public_html/index.html'));

    foreach ($paths as $path) {
        if ($path && file_exists($path)) {
            return response()->file($path);
        }
    }
    return view('welcome');
});

/*
|--------------------------------------------------------------------------
| Storage File Serving — serve file dari storage/app/public/ via PHP
|--------------------------------------------------------------------------
| Rute ini adalah fallback WAJIB karena public/storage/ adalah folder kosong
| (bukan symlink). Web server tidak bisa serve gambar langsung, jadi Laravel
| yang handle via route ini.
|
| URL: http://localhost:8000/storage/pets/namafile.jpg
|     → file: storage/app/public/pets/namafile.jpg
| */
Route::get('/storage/{path}', function (string $path) {
    // Keamanan: cegah directory traversal
    $path = str_replace(['..', '//'], '', $path);
    $path = ltrim($path, '/');

    $fullPath = storage_path('app/public/' . $path);

    if (!file_exists($fullPath) || !is_file($fullPath)) {
        abort(404, 'File not found: ' . $path);
    }

    $extension = strtolower(pathinfo($fullPath, PATHINFO_EXTENSION));
    $mimeMap = [
        'jpg'  => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'png'  => 'image/png',
        'webp' => 'image/webp',
        'gif'  => 'image/gif',
        'svg'  => 'image/svg+xml',
        'pdf'  => 'application/pdf',
    ];
    $contentType = $mimeMap[$extension] ?? 'application/octet-stream';

    // Baca dan kembalikan file langsung dengan header yang benar
    $content = file_get_contents($fullPath);

    return response($content, 200, [
        'Content-Type'        => $contentType,
        'Content-Length'      => strlen($content),
        'Cache-Control'       => 'public, max-age=604800',
        'Access-Control-Allow-Origin' => '*',
    ]);
})->where('path', '.+');

/*
|--------------------------------------------------------------------------
| Fallback Catch-All Route for React SPA (Super Robust Version)
|--------------------------------------------------------------------------
| Rute ini sangat kuat, melakukan pemindaian di berbagai kemungkinan 
| struktur folder hosting cPanel / VPS untuk menyajikan index.html React.
| */
Route::fallback(function () {
    // Jalur 1: Standar Laravel public_path
    $reactPath = public_path('index.html');
    if (file_exists($reactPath)) {
        return response()->file($reactPath);
    }

    // Jalur 2: Root path (sering terjadi di shared hosting yang memindahkan file public ke root)
    $reactPathRoot = base_path('index.html');
    if (file_exists($reactPathRoot)) {
        return response()->file($reactPathRoot);
    }

    // Jalur 3: Folder public di dalam base_path
    $reactPathPublic = base_path('public/index.html');
    if (file_exists($reactPathPublic)) {
        return response()->file($reactPathPublic);
    }

    // Jalur 4: Global DOCUMENT_ROOT (Ini adalah lokasi paling akurat untuk Root Web Server)
    if (isset($_SERVER['DOCUMENT_ROOT'])) {
        $docRootPath = rtrim($_SERVER['DOCUMENT_ROOT'], '/') . '/index.html';
        if (file_exists($docRootPath)) {
            return response()->file($docRootPath);
        }
    }

    // Jalur 5: DINAMIS & PALING AKURAT (Folder yang menaungi skrip index.php yang sedang berjalan!)
    if (isset($_SERVER['SCRIPT_FILENAME'])) {
        $scriptFolder = dirname($_SERVER['SCRIPT_FILENAME']);
        $scriptReactPath = rtrim($scriptFolder, '/') . '/index.html';
        if (file_exists($scriptReactPath)) {
            return response()->file($scriptReactPath);
        }
    }

    // Jalur 6: Saudara kembar Folder API (seringkali public_html bersebelahan dengan folder backend)
    $reactSibling = realpath(base_path('../public_html/index.html'));
    if ($reactSibling && file_exists($reactSibling)) {
        return response()->file($reactSibling);
    }

    return response()->json([
        'message' => 'React Index file not found.',
        'debug_paths_searched' => [
            'public_path' => public_path('index.html'),
            'base_path' => base_path('index.html'),
            'base_path_public' => base_path('public/index.html'),
            'document_root' => isset($_SERVER['DOCUMENT_ROOT']) ? $_SERVER['DOCUMENT_ROOT'] . '/index.html' : 'N/A',
            'sibling_public_html' => $reactSibling ?: 'N/A',
        ]
    ], 404);
});
