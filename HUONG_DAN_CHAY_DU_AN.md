# 🚀 Hướng Dẫn Chạy Dự Án

## 📋 Yêu Cầu Hệ Thống

Trước khi chạy, đảm bảo đã cài đặt:

- ✅ **Node.js** (phiên bản 16 trở lên)
- ✅ **MySQL** (phiên bản 8.0 trở lên)
- ✅ **npm** (đi kèm với Node.js)

**Kiểm tra:**
```bash
node --version
npm --version
mysql --version
```

---

## 🎯 Cách Chạy Dự Án (Lần Đầu)

### Bước 1: Cài Đặt Dependencies

#### 1.1. Cài đặt Frontend

```bash
cd /Users/macbook/btl_dtpm
npm install
```

#### 1.2. Cài đặt Backend

```bash
cd /Users/macbook/btl_dtpm/server
npm install
```

### Bước 2: Khởi Động MySQL

```bash
# Kiểm tra MySQL có chạy không
brew services list | grep mysql

# Nếu chưa chạy, khởi động
brew services start mysql
```

### Bước 3: Import Database

```bash
# Quay về thư mục gốc
cd /Users/macbook/btl_dtpm

# Import database
./import_db_fixed.sh database.sql
```

**Lưu ý:** Nếu script không chạy được, xem file `HUONG_DAN_IMPORT_DATABASE.md`

### Bước 4: Chạy Backend

Mở **Terminal thứ 1:**

```bash
cd /Users/macbook/btl_dtpm/server
npm start
```

**Kết quả mong đợi:**
```
✅ Connected to MySQL database
🚀 Server is running on port 3001
```

**Giữ Terminal này mở** (backend phải chạy liên tục)

### Bước 5: Chạy Frontend

Mở **Terminal thứ 2** (Terminal mới):

```bash
cd /Users/macbook/btl_dtpm
npm run dev
```

**Kết quả mong đợi:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

**Giữ Terminal này mở** (frontend phải chạy liên tục)

### Bước 6: Mở Trình Duyệt

1. Mở trình duyệt (Chrome, Firefox, Safari...)
2. Truy cập: **http://localhost:5173**
3. Giao diện quản lý giải đấu sẽ hiển thị

---

## 🔄 Cách Chạy Dự Án (Lần Sau)

Nếu đã chạy lần đầu, chỉ cần:

### 1. Khởi động MySQL (nếu chưa chạy)

```bash
brew services start mysql
```

### 2. Chạy Backend

**Terminal 1:**
```bash
cd /Users/macbook/btl_dtpm/server
npm start
```

### 3. Chạy Frontend

**Terminal 2:**
```bash
cd /Users/macbook/btl_dtpm
npm run dev
```

### 4. Mở trình duyệt

Truy cập: **http://localhost:5173**

---

## ⚡ Chạy Nhanh (Script Tự Động)

Nếu muốn chạy cả backend và frontend cùng lúc, tạo script:

### Tạo file `start.sh`:

```bash
#!/bin/bash

# Khởi động MySQL
brew services start mysql > /dev/null 2>&1

# Chạy Backend (background)
cd /Users/macbook/btl_dtpm/server
npm start > /dev/null 2>&1 &
BACKEND_PID=$!

# Đợi backend khởi động
sleep 3

# Chạy Frontend
cd /Users/macbook/btl_dtpm
npm run dev

# Khi dừng (Ctrl+C), dừng backend
trap "kill $BACKEND_PID" EXIT
```

**Sử dụng:**
```bash
chmod +x start.sh
./start.sh
```

---

## 🛑 Dừng Dự Án

### Dừng Frontend

Trong Terminal chạy frontend, nhấn: **Ctrl + C**

### Dừng Backend

Trong Terminal chạy backend, nhấn: **Ctrl + C**

Hoặc dừng tất cả:
```bash
# Dừng backend
pkill -f "node.*server.js"

# Dừng frontend
pkill -f "vite"
```

---

## ✅ Kiểm Tra Dự Án Đã Chạy

### 1. Kiểm tra Backend

```bash
curl http://localhost:3001/api/tournaments
```

**Kết quả:** Trả về JSON data (danh sách giải đấu)

### 2. Kiểm tra Frontend

Mở trình duyệt: `http://localhost:5173`

**Kết quả:** Giao diện web hiển thị

### 3. Kiểm tra Database

```bash
mysql -u root -e "USE sports_tournament_db; SELECT COUNT(*) FROM tournaments;"
```

**Kết quả:** Số lượng giải đấu (ví dụ: 6)

---

## 🐛 Xử Lý Lỗi

### Lỗi: "Cannot find module"

**Nguyên nhân:** Chưa cài đặt dependencies

**Cách sửa:**
```bash
# Frontend
cd /Users/macbook/btl_dtpm
npm install

# Backend
cd /Users/macbook/btl_dtpm/server
npm install
```

### Lỗi: "Port 3001 already in use"

**Nguyên nhân:** Backend đang chạy ở process khác

**Cách sửa:**
```bash
# Tìm và dừng process
lsof -ti:3001 | xargs kill -9

# Chạy lại
cd /Users/macbook/btl_dtpm/server
npm start
```

### Lỗi: "Port 5173 already in use"

**Nguyên nhân:** Frontend đang chạy ở process khác

**Cách sửa:**
```bash
# Tìm và dừng process
lsof -ti:5173 | xargs kill -9

# Chạy lại
cd /Users/macbook/btl_dtpm
npm run dev
```

### Lỗi: "Cannot connect to database"

**Nguyên nhân:** MySQL chưa chạy hoặc database chưa được import

**Cách sửa:**
```bash
# Khởi động MySQL
brew services start mysql

# Import database
cd /Users/macbook/btl_dtpm
./import_db_fixed.sh database.sql
```

### Lỗi: "Failed to fetch" trên web

**Nguyên nhân:** Backend không chạy

**Cách sửa:**
```bash
cd /Users/macbook/btl_dtpm/server
npm start
```

Xem thêm: `SUA_LOI_KET_NOI.md`

---

## 📋 Checklist Chạy Dự Án

### Lần Đầu:

- [ ] Đã cài Node.js và npm
- [ ] Đã cài MySQL
- [ ] Đã cài dependencies frontend: `npm install`
- [ ] Đã cài dependencies backend: `cd server && npm install`
- [ ] Đã khởi động MySQL: `brew services start mysql`
- [ ] Đã import database: `./import_db_fixed.sh database.sql`
- [ ] Đã chạy backend: `cd server && npm start`
- [ ] Đã chạy frontend: `npm run dev`
- [ ] Đã mở trình duyệt: `http://localhost:5173`

### Lần Sau:

- [ ] MySQL đang chạy: `brew services list | grep mysql`
- [ ] Backend đang chạy: `curl http://localhost:3001/api/tournaments`
- [ ] Frontend đang chạy: Mở `http://localhost:5173`

---

## 🎯 Tóm Tắt

### Chạy Lần Đầu:

```bash
# 1. Cài đặt
cd /Users/macbook/btl_dtpm
npm install
cd server && npm install && cd ..

# 2. Khởi động MySQL
brew services start mysql

# 3. Import database
./import_db_fixed.sh database.sql

# 4. Chạy backend (Terminal 1)
cd server
npm start

# 5. Chạy frontend (Terminal 2)
cd /Users/macbook/btl_dtpm
npm run dev

# 6. Mở trình duyệt
# http://localhost:5173
```

### Chạy Lần Sau:

```bash
# Terminal 1: Backend
cd /Users/macbook/btl_dtpm/server
npm start

# Terminal 2: Frontend
cd /Users/macbook/btl_dtpm
npm run dev

# Mở trình duyệt: http://localhost:5173
```

---

## 📞 Cần Giúp Đỡ?

Nếu gặp lỗi:

1. Xem file `SUA_LOI_KET_NOI.md` để sửa lỗi kết nối
2. Xem file `HUONG_DAN_IMPORT_DATABASE.md` để import database
3. Kiểm tra Console browser (F12) để xem lỗi cụ thể



