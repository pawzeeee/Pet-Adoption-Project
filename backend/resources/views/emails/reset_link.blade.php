<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Reset Password</title>
  <style>
    body { margin: 0; padding: 0; background: #f4f4f4; font-family: 'Segoe UI', Arial, sans-serif; }
    .wrapper { max-width: 560px; margin: 40px auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
    .header { background: #FFA552; padding: 36px 32px; text-align: center; }
    .header h1 { margin: 0; color: #fff; font-size: 26px; font-weight: 700; letter-spacing: -0.5px; }
    .header p { margin: 6px 0 0; color: rgba(255,255,255,0.85); font-size: 14px; }
    .body { padding: 36px 32px; }
    .body p { margin: 0 0 16px; color: #444; font-size: 15px; line-height: 1.6; }
    .btn-wrap { text-align: center; margin: 28px 0; }
    .btn { display: inline-block; background: #FFA552; color: #fff; text-decoration: none; padding: 14px 36px; border-radius: 50px; font-size: 16px; font-weight: 700; letter-spacing: 0.3px; }
    .notice { background: #fff8f0; border-left: 4px solid #FFA552; border-radius: 6px; padding: 14px 16px; margin: 20px 0; font-size: 13px; color: #7a5c40; }
    .link-fallback { word-break: break-all; color: #FFA552; font-size: 12px; }
    .footer { background: #f9f3ea; padding: 20px 32px; text-align: center; font-size: 12px; color: #999; border-top: 1px solid #eee; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <h1>Reset Password</h1>
      <p>MiuMiu Shop</p>
    </div>
    <div class="body">
      <p>Halo,</p>
      <p>Kami menerima permintaan untuk mereset password akunmu. Klik tombol di bawah untuk membuat password baru:</p>

      <div class="btn-wrap">
        <a href="{{ $resetUrl }}" class="btn">Reset Password Sekarang →</a>
      </div>

      <div class="notice">
        <strong>Link ini hanya berlaku selama 10 menit.</strong> Jika sudah kadaluarsa, kamu perlu meminta link baru dari halaman lupa password.
      </div>

      <p>Jika kamu tidak merasa meminta reset password, abaikan email ini — password kamu tidak akan berubah.</p>

      <p style="font-size: 13px; color: #888;">Atau salin link ini ke browser jika tombol tidak berfungsi:<br/>
        <span class="link-fallback">{{ $resetUrl }}</span>
      </p>
    </div>
    <div class="footer">
      © {{ date('Y') }} MiuMiu Shop. Semua hak dilindungi.
    </div>
  </div>
</body>
</html>
