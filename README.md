# SnapTask AI

**Biến hình ảnh thành hành động** — Ứng dụng iOS dùng AI để phân tích ảnh và gợi ý hành động thực tế.

## Kiến trúc

```
snap-task/
├── backend/          # Node.js + Express API
└── frontend/        # Expo React Native app
```

## Tính năng MVP (Phương án A)

1. **OCR + Phân tích hình ảnh** — Gemini 1.5 Flash phân tích ảnh, trích xuất nội dung
2. **Tạo Lịch / Nhắc nhở** — Tạo sự kiện calendar từ thông tin trong ảnh
3. **Flashcards / Tóm tắt** — Tạo thẻ ghi nhớ và tóm tắt từ tài liệu

## Hướng dẫn tiếp tục trên macOS

### 1. Clone repo
```bash
git clone <repo-url>
cd snap-task
```

### 2. Backend Setup

```bash
cd backend
npm install

# Tạo database PostgreSQL + PostGIS
# Ví dụ Docker:
docker run -d \
  -e POSTGRES_DB=sntask \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  postgis/postgis

# Chạy migrations
npm run db:migrate

# Tạo file .env
cp .env.example .env
# Điền GEMINI_API_KEY vào .env

# Start server
npm run dev
```

### 3. Frontend Setup (trên macOS)

```bash
cd frontend

# Cài đặt dependencies
npm install

# Prebuild iOS (tạo native folder)
npx expo prebuild --platform ios

# Mở Xcode workspace
open ios/snap-task.xcworkspace

# Trong Xcode:
# - Chọn target device (Simulator hoặc iPhone)
# - Sign với Apple Developer account của bạn
# - Build & Run (Cmd+R)

# Hoặc dùng EAS Build (cloud, không cần Xcode):
eas build --platform ios --local
```

### 4. Tạo GitHub repo (trên macOS)

```bash
# Kiểm tra GitHub CLI
gh auth login
gh repo create snap-task --public --source=. --push

# Hoặc tạo repo thủ công trên github.com rồi:
git remote add origin https://github.com/Vienkeodeo/snap-task.git
git branch -M main
git push -u origin main
```

### 5. Environment Variables cần thiết

**Backend (.env)**
```
PORT=3000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/sntask
GEMINI_API_KEY=your_gemini_api_key_here
JWT_SECRET=your_jwt_secret_here
```

**Frontend (.env)**
```
API_BASE_URL=http://localhost:3000
GEMINI_API_KEY=your_gemini_api_key_here
```

### 6. API Keys cần có

- **Gemini API Key**: https://aistudio.google.com/apikey
- **Apple Developer Account**: https://developer.apple.com (để build iOS)

## Cách chạy Expo Development Server

```bash
cd frontend
npx expo start
# Quét QR code bằng Expo Go app trên iPhone
```

## Cấu trúc Backend API

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/api/tasks` | Tạo task mới |
| GET | `/api/tasks` | Lấy danh sách tasks |
| POST | `/api/analyze` | Phân tích ảnh bằng AI |
| POST | `/api/calendar/create` | Tạo sự kiện calendar |
| GET | `/api/flashcards/:taskId` | Lấy flashcards |
| POST | `/api/flashcards/generate` | Tạo flashcards từ ảnh |

## Tech Stack

**Backend**: Node.js, Express, TypeScript, Gemini 1.5 Flash, PostgreSQL + PostGIS

**Frontend**: Expo SDK 52, React Native, TypeScript, Zustand, React Navigation

## Thứ tự ưu tiên khi tiếp tục trên Mac

1. Setup backend (npm install + chạy server)
2. Setup frontend (npm install + expo prebuild)
3. Build iOS trong Xcode
4. Test luồng: chụp ảnh → AI parse → tạo task/calendar
5. Thêm tính năng flashcards/summaries
