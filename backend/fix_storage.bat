@echo off
echo === Fix Storage Link untuk Pet Adoption ===
echo.

cd /d "%~dp0"

echo [1] Menghapus folder public\storage yang kosong...
if exist "public\storage" (
    rmdir /s /q "public\storage"
    echo     Done.
) else (
    echo     Folder tidak ada, skip.
)

echo [2] Membuat junction point (symlink) ke storage\app\public...
mklink /J "public\storage" "storage\app\public"

echo.
if exist "public\storage\pets" (
    echo [OK] Berhasil! Gambar sekarang bisa diakses via:
    echo      http://localhost:8000/storage/pets/namafile.jpg
) else (
    echo [GAGAL] Junction tidak terbuat. Coba jalankan sebagai Administrator.
    echo         Atau jalankan: php artisan storage:link
)

echo.
pause
