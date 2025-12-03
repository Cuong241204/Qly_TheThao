# 🏆 Hướng Dẫn Query Bảng Trận Đấu & Trọng Tài

## 📋 Cấu Trúc Bảng

### Bảng MATCHES (Trận đấu)
- `id` - ID trận đấu (tự động tăng)
- `tournamentId` - ID giải đấu (khóa ngoại)
- `team1Id` - ID đội 1 (khóa ngoại)
- `team2Id` - ID đội 2 (khóa ngoại)
- `refereeId` - ID trọng tài (khóa ngoại, có thể NULL)
- `date` - Ngày thi đấu
- `time` - Giờ thi đấu
- `venue` - Địa điểm
- `status` - Trạng thái (scheduled, completed, cancelled)
- `score1` - Tỷ số đội 1
- `score2` - Tỷ số đội 2
- `createdAt` - Ngày tạo
- `updatedAt` - Ngày cập nhật

### Bảng REFEREES (Trọng tài)
- `id` - ID trọng tài (tự động tăng)
- `name` - Tên trọng tài
- `phone` - Số điện thoại
- `email` - Email
- `experience` - Kinh nghiệm
- `status` - Trạng thái (active, inactive)
- `createdAt` - Ngày tạo
- `updatedAt` - Ngày cập nhật

---

## 🏆 QUERY BẢNG TRẬN ĐẤU (MATCHES)

### 1. Xem tất cả trận đấu

```sql
SELECT * FROM matches;
```

**Với định dạng đẹp:**
```sql
SELECT 
    id,
    tournamentId as 'ID giải đấu',
    team1Id as 'ID đội 1',
    team2Id as 'ID đội 2',
    date as 'Ngày',
    time as 'Giờ',
    status as 'Trạng thái',
    score1 as 'Tỷ số 1',
    score2 as 'Tỷ số 2'
FROM matches
ORDER BY date DESC;
```

---

### 2. Xem trận đấu với tên đội và giải đấu

```sql
SELECT 
    m.id,
    t.name as 'Giải đấu',
    t1.name as 'Đội 1',
    t2.name as 'Đội 2',
    m.date as 'Ngày',
    m.time as 'Giờ',
    m.status as 'Trạng thái',
    m.score1 as 'Tỷ số 1',
    m.score2 as 'Tỷ số 2'
FROM matches m
JOIN tournaments t ON m.tournamentId = t.id
JOIN teams t1 ON m.team1Id = t1.id
JOIN teams t2 ON m.team2Id = t2.id
ORDER BY m.date DESC;
```

---

### 3. Xem trận đấu đã hoàn thành

```sql
SELECT 
    m.id,
    t.name as 'Giải đấu',
    t1.name as 'Đội 1',
    t2.name as 'Đội 2',
    m.date as 'Ngày',
    m.score1 as 'Tỷ số 1',
    m.score2 as 'Tỷ số 2'
FROM matches m
JOIN tournaments t ON m.tournamentId = t.id
JOIN teams t1 ON m.team1Id = t1.id
JOIN teams t2 ON m.team2Id = t2.id
WHERE m.status = 'completed'
ORDER BY m.date DESC;
```

---

### 4. Xem trận đấu sắp diễn ra

```sql
SELECT 
    m.id,
    t.name as 'Giải đấu',
    t1.name as 'Đội 1',
    t2.name as 'Đội 2',
    m.date as 'Ngày',
    m.time as 'Giờ',
    m.venue as 'Địa điểm'
FROM matches m
JOIN tournaments t ON m.tournamentId = t.id
JOIN teams t1 ON m.team1Id = t1.id
JOIN teams t2 ON m.team2Id = t2.id
WHERE m.status = 'scheduled'
ORDER BY m.date ASC;
```

---

### 5. Xem trận đấu theo giải đấu

```sql
SELECT 
    m.id,
    t1.name as 'Đội 1',
    t2.name as 'Đội 2',
    m.date as 'Ngày',
    m.status as 'Trạng thái',
    m.score1 as 'Tỷ số 1',
    m.score2 as 'Tỷ số 2'
FROM matches m
JOIN teams t1 ON m.team1Id = t1.id
JOIN teams t2 ON m.team2Id = t2.id
WHERE m.tournamentId = 1
ORDER BY m.date DESC;
```

---

### 6. Xem trận đấu theo đội

```sql
SELECT 
    m.id,
    t.name as 'Giải đấu',
    CASE 
        WHEN m.team1Id = 1 THEN t2.name
        ELSE t1.name
    END as 'Đối thủ',
    m.date as 'Ngày',
    m.status as 'Trạng thái',
    CASE 
        WHEN m.team1Id = 1 THEN m.score1
        ELSE m.score2
    END as 'Tỷ số đội',
    CASE 
        WHEN m.team1Id = 1 THEN m.score2
        ELSE m.score1
    END as 'Tỷ số đối thủ'
FROM matches m
JOIN tournaments t ON m.tournamentId = t.id
JOIN teams t1 ON m.team1Id = t1.id
JOIN teams t2 ON m.team2Id = t2.id
WHERE m.team1Id = 1 OR m.team2Id = 1
ORDER BY m.date DESC;
```

---

### 7. Xem trận đấu theo ngày

```sql
SELECT 
    m.id,
    t.name as 'Giải đấu',
    t1.name as 'Đội 1',
    t2.name as 'Đội 2',
    m.time as 'Giờ',
    m.status as 'Trạng thái'
FROM matches m
JOIN tournaments t ON m.tournamentId = t.id
JOIN teams t1 ON m.team1Id = t1.id
JOIN teams t2 ON m.team2Id = t2.id
WHERE m.date = '2024-03-20'
ORDER BY m.time;
```

**Trận đấu hôm nay:**
```sql
SELECT * FROM matches WHERE date = CURDATE();
```

---

### 8. Xem trận đấu có tỷ số cao nhất

```sql
SELECT 
    m.id,
    t.name as 'Giải đấu',
    t1.name as 'Đội 1',
    t2.name as 'Đội 2',
    m.score1 as 'Tỷ số 1',
    m.score2 as 'Tỷ số 2',
    (m.score1 + m.score2) as 'Tổng bàn thắng'
FROM matches m
JOIN tournaments t ON m.tournamentId = t.id
JOIN teams t1 ON m.team1Id = t1.id
JOIN teams t2 ON m.team2Id = t2.id
WHERE m.status = 'completed'
ORDER BY (m.score1 + m.score2) DESC
LIMIT 10;
```

---

### 9. Xem trận đấu với trọng tài

```sql
SELECT 
    m.id,
    t.name as 'Giải đấu',
    t1.name as 'Đội 1',
    t2.name as 'Đội 2',
    r.name as 'Trọng tài',
    m.date as 'Ngày',
    m.status as 'Trạng thái'
FROM matches m
JOIN tournaments t ON m.tournamentId = t.id
JOIN teams t1 ON m.team1Id = t1.id
JOIN teams t2 ON m.team2Id = t2.id
LEFT JOIN referees r ON m.refereeId = r.id
WHERE m.refereeId IS NOT NULL
ORDER BY m.date DESC;
```

---

## 👨‍⚖️ QUERY BẢNG TRỌNG TÀI (REFEREES)

### 1. Xem tất cả trọng tài

```sql
SELECT * FROM referees;
```

**Với định dạng đẹp:**
```sql
SELECT 
    id,
    name as 'Tên',
    phone as 'Số điện thoại',
    email as 'Email',
    experience as 'Kinh nghiệm',
    status as 'Trạng thái'
FROM referees
ORDER BY id;
```

---

### 2. Xem trọng tài đang hoạt động

```sql
SELECT 
    id,
    name as 'Tên',
    phone as 'Số điện thoại',
    email as 'Email',
    experience as 'Kinh nghiệm'
FROM referees
WHERE status = 'active'
ORDER BY name;
```

---

### 3. Xem trọng tài và số trận đấu

```sql
SELECT 
    r.id,
    r.name as 'Tên trọng tài',
    r.status as 'Trạng thái',
    COUNT(m.id) as 'Số trận đấu',
    SUM(CASE WHEN m.status = 'completed' THEN 1 ELSE 0 END) as 'Đã hoàn thành',
    SUM(CASE WHEN m.status = 'scheduled' THEN 1 ELSE 0 END) as 'Sắp diễn ra'
FROM referees r
LEFT JOIN matches m ON r.id = m.refereeId
GROUP BY r.id, r.name, r.status
ORDER BY COUNT(m.id) DESC;
```

---

### 4. Xem trọng tài bận nhất

```sql
SELECT 
    r.id,
    r.name as 'Tên trọng tài',
    COUNT(m.id) as 'Số trận đấu',
    SUM(CASE WHEN m.status = 'scheduled' THEN 1 ELSE 0 END) as 'Sắp diễn ra'
FROM referees r
LEFT JOIN matches m ON r.id = m.refereeId
GROUP BY r.id, r.name
HAVING COUNT(m.id) > 0
ORDER BY COUNT(m.id) DESC
LIMIT 10;
```

---

### 5. Xem trọng tài theo ID

```sql
SELECT 
    r.id,
    r.name as 'Tên',
    r.phone as 'Số điện thoại',
    r.email as 'Email',
    r.experience as 'Kinh nghiệm',
    r.status as 'Trạng thái',
    COUNT(m.id) as 'Số trận đấu'
FROM referees r
LEFT JOIN matches m ON r.id = m.refereeId
WHERE r.id = 1
GROUP BY r.id, r.name, r.phone, r.email, r.experience, r.status;
```

**Danh sách trận đấu của trọng tài:**
```sql
SELECT 
    m.id,
    t.name as 'Giải đấu',
    t1.name as 'Đội 1',
    t2.name as 'Đội 2',
    m.date as 'Ngày',
    m.status as 'Trạng thái'
FROM matches m
JOIN tournaments t ON m.tournamentId = t.id
JOIN teams t1 ON m.team1Id = t1.id
JOIN teams t2 ON m.team2Id = t2.id
WHERE m.refereeId = 1
ORDER BY m.date DESC;
```

---

## 📊 QUERY THỐNG KÊ & KẾT HỢP

### 1. Thống kê trận đấu theo giải đấu

```sql
SELECT 
    t.id,
    t.name as 'Giải đấu',
    COUNT(m.id) as 'Tổng trận',
    SUM(CASE WHEN m.status = 'completed' THEN 1 ELSE 0 END) as 'Đã hoàn thành',
    SUM(CASE WHEN m.status = 'scheduled' THEN 1 ELSE 0 END) as 'Sắp diễn ra',
    SUM(CASE WHEN m.status = 'cancelled' THEN 1 ELSE 0 END) as 'Đã hủy'
FROM tournaments t
LEFT JOIN matches m ON t.id = m.tournamentId
GROUP BY t.id, t.name
ORDER BY COUNT(m.id) DESC;
```

---

### 2. Thống kê trận đấu theo trạng thái

```sql
SELECT 
    status as 'Trạng thái',
    COUNT(*) as 'Số lượng'
FROM matches
GROUP BY status
ORDER BY COUNT(*) DESC;
```

---

### 3. Thống kê trận đấu theo tháng

```sql
SELECT 
    DATE_FORMAT(date, '%Y-%m') as 'Tháng',
    COUNT(*) as 'Số trận đấu',
    SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as 'Đã hoàn thành',
    SUM(CASE WHEN status = 'scheduled' THEN 1 ELSE 0 END) as 'Sắp diễn ra'
FROM matches
GROUP BY DATE_FORMAT(date, '%Y-%m')
ORDER BY DATE_FORMAT(date, '%Y-%m') DESC;
```

---

### 4. Xem trận đấu hôm nay

```sql
SELECT 
    m.id,
    t.name as 'Giải đấu',
    t1.name as 'Đội 1',
    t2.name as 'Đội 2',
    m.time as 'Giờ',
    m.venue as 'Địa điểm',
    m.status as 'Trạng thái'
FROM matches m
JOIN tournaments t ON m.tournamentId = t.id
JOIN teams t1 ON m.team1Id = t1.id
JOIN teams t2 ON m.team2Id = t2.id
WHERE m.date = CURDATE()
ORDER BY m.time;
```

---

## 🗑️ XÓA DỮ LIỆU

### ⚠️ LƯU Ý QUAN TRỌNG

Khi xóa dữ liệu trên giao diện, dữ liệu sẽ **TỰ ĐỘNG** bị xóa trong database:

1. **Xóa trận đấu:**
   - Trận đấu sẽ bị xóa khỏi database
   - Nếu trận đấu đã hoàn thành, thống kê đội sẽ được hoàn nguyên tự động

2. **Xóa trọng tài:**
   - Trọng tài sẽ bị xóa khỏi database
   - Các trận đấu liên quan sẽ có `refereeId = NULL` (ON DELETE SET NULL)

---

## 🚀 SỬ DỤNG SCRIPT

Đã tạo script `query_matches_referees.sh` với menu tương tác:

```bash
./query_matches_referees.sh
```

Script có 20 chức năng query phổ biến cho cả hai bảng.

---

## 💡 VÍ DỤ THỰC TẾ

### Ví dụ 1: Xem lịch thi đấu tuần này

```sql
SELECT 
    m.id,
    t.name as 'Giải đấu',
    t1.name as 'Đội 1',
    t2.name as 'Đội 2',
    m.date as 'Ngày',
    m.time as 'Giờ',
    m.venue as 'Địa điểm'
FROM matches m
JOIN tournaments t ON m.tournamentId = t.id
JOIN teams t1 ON m.team1Id = t1.id
JOIN teams t2 ON m.team2Id = t2.id
WHERE m.date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY)
  AND m.status = 'scheduled'
ORDER BY m.date, m.time;
```

---

### Ví dụ 2: Tìm trọng tài rảnh nhất

```sql
SELECT 
    r.id,
    r.name,
    COUNT(m.id) as 'Số trận đấu'
FROM referees r
LEFT JOIN matches m ON r.id = m.refereeId AND m.status = 'scheduled'
WHERE r.status = 'active'
GROUP BY r.id, r.name
ORDER BY COUNT(m.id) ASC
LIMIT 5;
```

---

### Ví dụ 3: Thống kê trận đấu đầy đủ

```sql
SELECT 
    COUNT(*) as 'Tổng trận đấu',
    SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as 'Đã hoàn thành',
    SUM(CASE WHEN status = 'scheduled' THEN 1 ELSE 0 END) as 'Sắp diễn ra',
    SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as 'Đã hủy',
    COUNT(DISTINCT tournamentId) as 'Số giải đấu',
    COUNT(DISTINCT refereeId) as 'Số trọng tài'
FROM matches;
```

---

## 📌 LƯU Ý

1. **Luôn dùng JOIN** khi cần thông tin từ nhiều bảng
2. **Dùng LEFT JOIN** để bao gồm cả trận đấu không có trọng tài
3. **Dùng WHERE** để lọc dữ liệu cụ thể
4. **Dùng GROUP BY** khi thống kê
5. **Khi xóa trận đấu đã hoàn thành**, thống kê đội sẽ tự động được hoàn nguyên

---

## 🔗 XEM THÊM

- File hướng dẫn đầy đủ: `HUONG_DAN_QUERY_DATABASE.md`
- Script demo tất cả bảng: `query_demo.sh`
- Script query trận đấu & trọng tài: `query_matches_referees.sh`

