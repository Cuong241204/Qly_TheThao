# 🏆 Hướng Dẫn Query Bảng Giải Đấu (TOURNAMENTS)

## 📋 Cấu Trúc Bảng

Bảng `tournaments` có các cột:
- `id` - ID giải đấu (tự động tăng)
- `name` - Tên giải đấu
- `sport` - Môn thể thao
- `startDate` - Ngày bắt đầu
- `endDate` - Ngày kết thúc
- `status` - Trạng thái (active, upcoming, completed)
- `description` - Mô tả
- `createdAt` - Ngày tạo
- `updatedAt` - Ngày cập nhật

---

## 🔍 CÁC QUERY PHỔ BIẾN

### 1. Xem tất cả giải đấu

```sql
SELECT * FROM tournaments;
```

**Hoặc với định dạng đẹp:**
```sql
SELECT 
    id,
    name as 'Tên giải đấu',
    sport as 'Môn thể thao',
    status as 'Trạng thái',
    startDate as 'Ngày bắt đầu',
    endDate as 'Ngày kết thúc'
FROM tournaments
ORDER BY id;
```

**Chạy trong terminal:**
```bash
mysql -u root sports_tournament_db -e "SELECT * FROM tournaments;"
```

---

### 2. Đếm số lượng giải đấu

```sql
SELECT COUNT(*) as 'Tổng số giải đấu' FROM tournaments;
```

**Theo trạng thái:**
```sql
SELECT 
    status as 'Trạng thái',
    COUNT(*) as 'Số lượng'
FROM tournaments
GROUP BY status;
```

**Theo môn thể thao:**
```sql
SELECT 
    sport as 'Môn thể thao',
    COUNT(*) as 'Số lượng'
FROM tournaments
GROUP BY sport
ORDER BY COUNT(*) DESC;
```

---

### 3. Xem giải đấu theo trạng thái

**Giải đấu đang diễn ra:**
```sql
SELECT * FROM tournaments WHERE status = 'active';
```

**Giải đấu sắp diễn ra:**
```sql
SELECT * FROM tournaments WHERE status = 'upcoming';
```

**Giải đấu đã kết thúc:**
```sql
SELECT * FROM tournaments WHERE status = 'completed';
```

---

### 4. Xem giải đấu theo môn thể thao

```sql
SELECT * FROM tournaments WHERE sport = 'Bóng đá';
```

```sql
SELECT * FROM tournaments WHERE sport = 'Bóng rổ';
```

```sql
SELECT * FROM tournaments WHERE sport = 'Tennis';
```

---

### 5. Tìm kiếm giải đấu theo tên

```sql
SELECT * FROM tournaments WHERE name LIKE '%Bóng đá%';
```

```sql
SELECT * FROM tournaments WHERE name LIKE '%Sinh viên%';
```

**Tìm kiếm trong cả tên và môn thể thao:**
```sql
SELECT * FROM tournaments 
WHERE name LIKE '%Bóng%' OR sport LIKE '%Bóng%';
```

---

### 6. Xem giải đấu theo ID

```sql
SELECT * FROM tournaments WHERE id = 1;
```

**Với đầy đủ thông tin:**
```sql
SELECT 
    id,
    name as 'Tên giải đấu',
    sport as 'Môn thể thao',
    startDate as 'Ngày bắt đầu',
    endDate as 'Ngày kết thúc',
    status as 'Trạng thái',
    description as 'Mô tả',
    createdAt as 'Ngày tạo',
    updatedAt as 'Ngày cập nhật'
FROM tournaments
WHERE id = 1;
```

---

### 7. Xem giải đấu trong khoảng thời gian

```sql
SELECT * FROM tournaments 
WHERE startDate BETWEEN '2024-03-01' AND '2024-03-31';
```

**Giải đấu diễn ra trong tháng 3/2024:**
```sql
SELECT * FROM tournaments 
WHERE MONTH(startDate) = 3 AND YEAR(startDate) = 2024;
```

**Giải đấu diễn ra trong năm 2024:**
```sql
SELECT * FROM tournaments 
WHERE YEAR(startDate) = 2024;
```

---

### 8. Xem giải đấu sắp kết thúc

**Trong 30 ngày tới:**
```sql
SELECT 
    id,
    name,
    sport,
    endDate,
    DATEDIFF(endDate, CURDATE()) as 'Còn lại (ngày)'
FROM tournaments 
WHERE endDate BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)
ORDER BY endDate;
```

**Sắp kết thúc trong tuần này:**
```sql
SELECT * FROM tournaments 
WHERE endDate BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY);
```

---

### 9. Xem giải đấu mới nhất

```sql
SELECT * FROM tournaments 
ORDER BY createdAt DESC 
LIMIT 5;
```

**Hoặc theo ID (giả sử ID tự động tăng):**
```sql
SELECT * FROM tournaments 
ORDER BY id DESC 
LIMIT 5;
```

---

### 10. Xem giải đấu có thời gian dài nhất

```sql
SELECT 
    id,
    name,
    sport,
    startDate,
    endDate,
    DATEDIFF(endDate, startDate) as 'Thời gian (ngày)'
FROM tournaments 
ORDER BY DATEDIFF(endDate, startDate) DESC
LIMIT 5;
```

---

### 11. Thống kê giải đấu theo môn thể thao

```sql
SELECT 
    sport as 'Môn thể thao',
    COUNT(*) as 'Tổng số',
    SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as 'Đang diễn ra',
    SUM(CASE WHEN status = 'upcoming' THEN 1 ELSE 0 END) as 'Sắp diễn ra',
    SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as 'Đã kết thúc'
FROM tournaments 
GROUP BY sport
ORDER BY COUNT(*) DESC;
```

---

### 12. Xem giải đấu có mô tả

```sql
SELECT 
    id,
    name,
    sport,
    description
FROM tournaments 
WHERE description IS NOT NULL AND description != '';
```

---

### 13. Sắp xếp giải đấu

**Theo ngày bắt đầu (sớm nhất trước):**
```sql
SELECT * FROM tournaments ORDER BY startDate ASC;
```

**Theo ngày kết thúc (sớm nhất trước):**
```sql
SELECT * FROM tournaments ORDER BY endDate ASC;
```

**Theo tên (A-Z):**
```sql
SELECT * FROM tournaments ORDER BY name ASC;
```

**Theo môn thể thao:**
```sql
SELECT * FROM tournaments ORDER BY sport, name;
```

---

## 🚀 SỬ DỤNG SCRIPT

Đã tạo script `query_tournaments.sh` với menu tương tác:

```bash
./query_tournaments.sh
```

Script có 15 chức năng query phổ biến cho bảng giải đấu.

---

## 💡 VÍ DỤ THỰC TẾ

### Ví dụ 1: Xem tất cả giải đấu bóng đá đang diễn ra

```sql
SELECT 
    id,
    name,
    startDate,
    endDate
FROM tournaments
WHERE sport = 'Bóng đá' AND status = 'active';
```

**Chạy:**
```bash
mysql -u root sports_tournament_db -e "
SELECT id, name, startDate, endDate 
FROM tournaments 
WHERE sport = 'Bóng đá' AND status = 'active';
"
```

---

### Ví dụ 2: Tìm giải đấu có từ "Sinh viên"

```sql
SELECT * FROM tournaments WHERE name LIKE '%Sinh viên%';
```

**Chạy:**
```bash
mysql -u root sports_tournament_db -e "SELECT * FROM tournaments WHERE name LIKE '%Sinh viên%';"
```

---

### Ví dụ 3: Xem giải đấu diễn ra trong tháng 3/2024

```sql
SELECT 
    id,
    name,
    sport,
    startDate,
    endDate,
    status
FROM tournaments
WHERE MONTH(startDate) = 3 AND YEAR(startDate) = 2024;
```

---

### Ví dụ 4: Thống kê tổng quan

```sql
SELECT 
    COUNT(*) as 'Tổng giải đấu',
    COUNT(CASE WHEN status = 'active' THEN 1 END) as 'Đang diễn ra',
    COUNT(CASE WHEN status = 'upcoming' THEN 1 END) as 'Sắp diễn ra',
    COUNT(DISTINCT sport) as 'Số môn thể thao'
FROM tournaments;
```

---

## 📝 LƯU Ý

1. **Luôn dùng WHERE khi query** để tránh lấy quá nhiều dữ liệu
2. **Dùng LIMIT** khi query có thể trả về nhiều kết quả
3. **Kiểm tra kết nối database** trước khi query
4. **Backup dữ liệu** trước khi UPDATE hoặc DELETE

---

## 🔗 XEM THÊM

- File hướng dẫn đầy đủ: `HUONG_DAN_QUERY_DATABASE.md`
- Script demo tất cả bảng: `query_demo.sh`
- Script query giải đấu: `query_tournaments.sh`

