# 📚 Hướng Dẫn Import Database Mới

## 🎯 Mục Đích

Hướng dẫn cách import file SQL mới vào database để web hiển thị dữ liệu mới.

---

## 🚀 Cách 1: Dùng Script Tự Động (Khuyến nghị)

### Bước 1: Chuẩn Bị File SQL

Đảm bảo file SQL của bạn:
- ✅ Có cấu trúc bảng: tournaments, teams, matches, referees, players, tournament_teams
- ✅ Có lệnh `DROP TABLE IF EXISTS` trước mỗi `CREATE TABLE`
- ✅ Có dữ liệu `INSERT INTO` để thêm dữ liệu
- ✅ Không tạo database trong file (hoặc tên là `sports_tournament_db`)

### Bước 2: Chạy Script

```bash
# Di chuyển đến thư mục dự án
cd /Users/macbook/btl_dtpm

# Chạy script với file SQL của bạn
./import_db_fixed.sh ten_file.sql
```

**Ví dụ:**
```bash
./import_db_fixed.sh database_test.sql
./import_db_fixed.sh my_database.sql
```

### Bước 3: Xem Kết Quả

Script sẽ tự động:
- ✅ Backup database cũ
- ✅ Xóa database cũ
- ✅ Tạo database mới
- ✅ Import dữ liệu mới
- ✅ Kiểm tra dữ liệu
- ✅ Restart backend

**Kết quả mong đợi:**
```
✅ Đã import thành công!
📊 Kiểm tra dữ liệu:
Số giải đấu: 6
Số đội: 10
Số trận đấu: 15
...
✅ Hoàn tất!
```

### Bước 4: Kiểm Tra Trên Web

1. Mở trình duyệt: `http://localhost:5173`
2. Nhấn **F5** (hoặc Cmd+R) để refresh
3. Dữ liệu mới sẽ hiển thị trên giao diện

---

## 🔧 Cách 2: Làm Thủ Công

Nếu script không chạy được, làm thủ công từng bước:

### Bước 1: Xóa Database Cũ

```bash
mysql -u root -e "DROP DATABASE IF EXISTS sports_tournament_db;"
```

### Bước 2: Tạo Database Mới

```bash
mysql -u root -e "CREATE DATABASE sports_tournament_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### Bước 3: Import File SQL

```bash
mysql -u root sports_tournament_db --default-character-set=utf8mb4 < ten_file.sql
```

**Lưu ý:** Thay `ten_file.sql` bằng tên file SQL của bạn.

### Bước 4: Kiểm Tra Database

```bash
# Kiểm tra bảng
mysql -u root sports_tournament_db -e "SHOW TABLES;"

# Kiểm tra dữ liệu
mysql -u root sports_tournament_db -e "SELECT COUNT(*) as 'Số giải đấu' FROM tournaments;"
mysql -u root sports_tournament_db -e "SELECT COUNT(*) as 'Số đội' FROM teams;"
mysql -u root sports_tournament_db -e "SELECT COUNT(*) as 'Số trận đấu' FROM matches;"
```

**Kết quả phải có:**
- 6 bảng: tournaments, teams, matches, referees, players, tournament_teams
- Số lượng bản ghi > 0

### Bước 5: Restart Backend

```bash
# Dừng backend cũ
pkill -f "node server.js"

# Chạy lại backend
cd server
npm start
```

**Kiểm tra backend:**
```bash
curl http://localhost:3001/api/tournaments
```

Phải trả về JSON data, không phải lỗi.

### Bước 6: Refresh Trang Web

1. Mở trình duyệt: `http://localhost:5173`
2. Nhấn **F5** (hoặc Cmd+R) để refresh
3. Dữ liệu mới sẽ hiển thị

---

## ⚠️ Lưu Ý Quan Trọng

### 1. Cấu Trúc File SQL

File SQL của bạn phải có:

```sql
-- Xóa bảng cũ
DROP TABLE IF EXISTS matches;
DROP TABLE IF EXISTS tournament_teams;
DROP TABLE IF EXISTS players;
DROP TABLE IF EXISTS referees;
DROP TABLE IF EXISTS teams;
DROP TABLE IF EXISTS tournaments;

-- Tạo bảng mới
CREATE TABLE tournaments (...);
CREATE TABLE teams (...);
...

-- Thêm dữ liệu
INSERT INTO tournaments (...) VALUES (...);
INSERT INTO teams (...) VALUES (...);
...
```

### 2. Tên Database

- File SQL **KHÔNG nên** có lệnh `CREATE DATABASE` (script sẽ tự tạo)
- Hoặc nếu có, tên database phải là `sports_tournament_db`

### 3. Charset

- Luôn dùng `--default-character-set=utf8mb4` khi import
- Database phải có charset `utf8mb4_unicode_ci`

### 4. Thứ Tự Import

Đảm bảo thứ tự đúng:
1. tournaments
2. teams
3. referees
4. players
5. tournament_teams
6. matches

---

## 🐛 Xử Lý Lỗi

### Lỗi: "Permission denied"

```bash
chmod +x import_db_fixed.sh
./import_db_fixed.sh ten_file.sql
```

### Lỗi: "File không tồn tại"

```bash
# Kiểm tra file có trong thư mục không
ls -la *.sql

# Đảm bảo đang ở đúng thư mục
cd /Users/macbook/btl_dtpm
```

### Lỗi: "Table doesn't exist"

File SQL phải có `DROP TABLE IF EXISTS` trước `CREATE TABLE`.

### Lỗi: "Cannot connect to database"

```bash
# Kiểm tra MySQL đang chạy
brew services list | grep mysql

# Nếu chưa chạy, khởi động
brew services start mysql
```

### Lỗi: "Failed to fetch" trên web

```bash
# Kiểm tra backend có chạy không
curl http://localhost:3001/api/tournaments

# Nếu không, restart backend
pkill -f "node server.js"
cd server && npm start
```

### Dữ Liệu Không Hiển Thị Trên Web

1. **Kiểm tra backend:**
   ```bash
   curl http://localhost:3001/api/tournaments
   ```

2. **Hard refresh trang web:**
   - Mac: Cmd + Shift + R
   - Windows: Ctrl + Shift + R

3. **Xem Console browser (F12):**
   - Kiểm tra có lỗi màu đỏ không
   - Kiểm tra Network tab xem request có thành công không

---

## 📋 Checklist

Trước khi import:
- [ ] File SQL có đầy đủ CREATE TABLE
- [ ] File SQL có INSERT INTO để thêm dữ liệu
- [ ] MySQL đang chạy: `brew services list | grep mysql`
- [ ] Đang ở đúng thư mục: `cd /Users/macbook/btl_dtpm`

Sau khi import:
- [ ] Database đã được tạo: `mysql -u root -e "SHOW DATABASES LIKE 'sports_tournament_db';"`
- [ ] Bảng đã được tạo: `mysql -u root sports_tournament_db -e "SHOW TABLES;"`
- [ ] Dữ liệu đã được import: `mysql -u root sports_tournament_db -e "SELECT COUNT(*) FROM tournaments;"`
- [ ] Backend đã restart: `curl http://localhost:3001/api/tournaments`
- [ ] Frontend hiển thị dữ liệu mới (refresh F5)

---

## 💡 Ví Dụ Cụ Thể

### Ví dụ: Import file `database_test.sql`

```bash
# 1. Di chuyển đến thư mục
cd /Users/macbook/btl_dtpm

# 2. Chạy script
./import_db_fixed.sh database_test.sql

# 3. Xem kết quả
# Script sẽ hiển thị số lượng bản ghi đã import

# 4. Kiểm tra API
curl http://localhost:3001/api/tournaments

# 5. Mở trình duyệt
# http://localhost:5173
# Nhấn F5 để refresh
```

---

## ✅ Tóm Tắt

**Cách nhanh nhất:**
```bash
cd /Users/macbook/btl_dtpm
./import_db_fixed.sh ten_file.sql
```

**Sau đó:**
1. Kiểm tra kết quả trong Terminal
2. Mở `http://localhost:5173`
3. Nhấn F5 để refresh
4. Xem dữ liệu mới trên giao diện

---

## 📞 Cần Giúp Đỡ?

Nếu gặp lỗi:
1. Xem phần "Xử Lý Lỗi" ở trên
2. Kiểm tra từng bước trong Checklist
3. Xem Console browser (F12) để biết lỗi cụ thể





