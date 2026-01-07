# Start Backend
Start-Process -NoNewWindow -FilePath "python" -ArgumentList "manage.py runserver 0.0.0.0:8000" -WorkingDirectory "backend"

# Start Frontend
Set-Location "frontend"
npm run dev
