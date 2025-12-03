# 📚 Hướng Dẫn Query Dữ Liệu Từ Database

## 🗂️ Cấu Trúc Database

Database `sports_tournament_db` có **6 bảng**:

1. **tournaments** - Giải đấu
2. **teams** - Đội bóng
3. **referees** - Trọng tài
4. **players** - Cầu thủ
5. **matches** - Trận đấu
6. **tournament_teams** - Liên kết giải đấu và đội (bảng trung gian)

---

## 🔍 Cách Kết Nối Database

### Cách 1: Dùng MySQL Command Line

```bash
mysql -u root sports_tournament_db
```

### Cách 2: Dùng MySQL Command với Query Trực Tiếp

```bash
mysql -u root sports_tournament_db -e "SELECT * FROM tournaments;"
```

### Cách 3: Dùng File SQL

Tạo file `query.sql` và chạy:
```bash
mysql -u root sports_tournament_db < query.sql
```

---

## 📊 QUERY CƠ BẢN

### 1. Bảng TOURNAMENTS (Giải đấu)

#### Xem tất cả giải đấu
```sql
SELECT * FROM tournaments;
```

#### Xem giải đấu theo trạng thái
```sql
-- Giải đấu đang diễn ra
SELECT * FROM tournaments WHERE status = 'active';

-- Giải đấu sắp diễn ra
SELECT * FROM tournaments WHERE status = 'upcoming';

-- Giải đấu đã kết thúc
SELECT * FROM tournaments WHERE status = 'completed';
```

#### Xem giải đấu theo môn thể thao
```sql
SELECT * FROM tournaments WHERE sport = 'Bóng đá';
SELECT * FROM tournaments WHERE sport = 'Bóng rổ';
```

#### Đếm số lượng giải đấu
```sql
SELECT COUNT(*) as 'Tổng số giải đấu' FROM tournaments;
SELECT sport, COUNT(*) as 'Số lượng' FROM tournaments GROUP BY sport;
```

#### Tìm giải đấu theo tên
```sql
SELECT * FROM tournaments WHERE name LIKE '%Bóng đá%';
```

---

### 2. Bảng TEAMS (Đội bóng)

#### Xem tất cả đội
```sql
SELECT * FROM teams;
```

#### Xem đội có thống kê tốt nhất
```sql
-- Đội thắng nhiều nhất
SELECT * FROM teams ORDER BY wins DESC LIMIT 5;

-- Đội có tỷ lệ thắng cao nhất
SELECT 
    id, 
    name, 
    wins, 
    losses, 
    draws,
    (wins + losses + draws) as total_matches,
    ROUND(wins * 100.0 / NULLIF(wins + losses + draws, 0), 2) as win_rate
FROM teams 
WHERE (wins + losses + draws) > 0
ORDER BY win_rate DESC;
```

#### Xem thống kê đầy đủ của đội
```sql
SELECT 
    id,
    name,
    logo,
    wins as 'Thắng',
    losses as 'Thua',
    draws as 'Hòa',
    (wins + losses + draws) as 'Tổng trận',
    createdAt as 'Ngày tạo'
FROM teams
ORDER BY wins DESC;
```

---

### 3. Bảng MATCHES (Trận đấu)

#### Xem tất cả trận đấu
```sql
SELECT * FROM matches;
```

#### Xem trận đấu đã hoàn thành
```sql
SELECT * FROM matches WHERE status = 'completed';
```

#### Xem trận đấu sắp diễn ra
```sql
SELECT * FROM matches WHERE status = 'scheduled' ORDER BY date ASC;
```

#### Xem trận đấu trong khoảng thời gian
```sql
SELECT * FROM matches 
WHERE date BETWEEN '2024-03-01' AND '2024-03-31';
```

#### Xem trận đấu có tỷ số cao nhất
```sql
SELECT * FROM matches 
WHERE status = 'completed' 
ORDER BY (score1 + score2) DESC 
LIMIT 5;
```

---

### 4. Bảng REFEREES (Trọng tài)

#### Xem tất cả trọng tài
```sql
SELECT * FROM referees;
```

#### Xem trọng tài đang hoạt động
```sql
SELECT * FROM referees WHERE status = 'active';
```

#### Đếm số trận đấu mỗi trọng tài đã điều khiển
```sql
SELECT 
    r.id,
    r.name,
    COUNT(m.id) as 'Số trận đấu'
FROM referees r
LEFT JOIN matches m ON r.id = m.refereeId
GROUP BY r.id, r.name
ORDER BY COUNT(m.id) DESC;
```

---

### 5. Bảng PLAYERS (Cầu thủ)

#### Xem tất cả cầu thủ
```sql
SELECT * FROM players;
```

#### Xem cầu thủ của một đội
```sql
SELECT * FROM players WHERE teamId = 1;
```

#### Xem cầu thủ theo vị trí
```sql
SELECT * FROM players WHERE position = 'Tiền đạo';
SELECT * FROM players WHERE position = 'Thủ môn';
```

#### Xem cầu thủ theo độ tuổi
```sql
SELECT * FROM players WHERE age BETWEEN 18 AND 25;
```

---

### 6. Bảng TOURNAMENT_TEAMS (Liên kết giải đấu - đội)

#### Xem các đội tham gia một giải đấu
```sql
SELECT * FROM tournament_teams WHERE tournamentId = 1;
```

#### Đếm số đội trong mỗi giải đấu
```sql
SELECT 
    t.id,
    t.name,
    COUNT(tt.teamId) as 'Số đội tham gia'
FROM tournaments t
LEFT JOIN tournament_teams tt ON t.id = tt.tournamentId
GROUP BY t.id, t.name;
```

---

## 🔗 QUERY VỚI JOIN (Kết hợp nhiều bảng)

### 1. Xem trận đấu với tên đội và giải đấu

```sql
SELECT 
    m.id,
    t.name as 'Giải đấu',
    t1.name as 'Đội 1',
    t2.name as 'Đội 2',
    m.date as 'Ngày',
    m.time as 'Giờ',
    m.venue as 'Địa điểm',
    m.status as 'Trạng thái',
    m.score1 as 'Tỷ số 1',
    m.score2 as 'Tỷ số 2'
FROM matches m
JOIN tournaments t ON m.tournamentId = t.id
JOIN teams t1 ON m.team1Id = t1.id
JOIN teams t2 ON m.team2Id = t2.id
ORDER BY m.date DESC;
```

### 2. Xem trận đấu với trọng tài

```sql
SELECT 
    m.id,
    t.name as 'Giải đấu',
    t1.name as 'Đội 1',
    t2.name as 'Đội 2',
    r.name as 'Trọng tài',
    m.date,
    m.status
FROM matches m
JOIN tournaments t ON m.tournamentId = t.id
JOIN teams t1 ON m.team1Id = t1.id
JOIN teams t2 ON m.team2Id = t2.id
LEFT JOIN referees r ON m.refereeId = r.id
ORDER BY m.date DESC;
```

### 3. Xem cầu thủ với tên đội

```sql
SELECT 
    p.id,
    p.name as 'Tên cầu thủ',
    p.number as 'Số áo',
    p.position as 'Vị trí',
    p.age as 'Tuổi',
    t.name as 'Đội bóng',
    t.logo as 'Logo'
FROM players p
JOIN teams t ON p.teamId = t.id
ORDER BY t.name, p.number;
```

### 4. Xem các đội tham gia giải đấu

```sql
SELECT 
    t.id as 'ID giải đấu',
    t.name as 'Tên giải đấu',
    t.sport as 'Môn thể thao',
    tm.name as 'Tên đội',
    tm.logo as 'Logo',
    tm.wins as 'Thắng',
    tm.losses as 'Thua',
    tm.draws as 'Hòa'
FROM tournaments t
JOIN tournament_teams tt ON t.id = tt.tournamentId
JOIN teams tm ON tt.teamId = tm.id
WHERE t.id = 1
ORDER BY tm.wins DESC;
```

---

## 📈 QUERY THỐNG KÊ

### 1. Thống kê tổng quan

```sql
SELECT 
    (SELECT COUNT(*) FROM tournaments) as 'Tổng giải đấu',
    (SELECT COUNT(*) FROM teams) as 'Tổng đội',
    (SELECT COUNT(*) FROM matches) as 'Tổng trận đấu',
    (SELECT COUNT(*) FROM matches WHERE status = 'completed') as 'Trận đã hoàn thành',
    (SELECT COUNT(*) FROM referees) as 'Tổng trọng tài',
    (SELECT COUNT(*) FROM players) as 'Tổng cầu thủ';
```

### 2. Thống kê theo môn thể thao

```sql
SELECT 
    sport as 'Môn thể thao',
    COUNT(*) as 'Số giải đấu',
    SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as 'Đang diễn ra',
    SUM(CASE WHEN status = 'upcoming' THEN 1 ELSE 0 END) as 'Sắp diễn ra'
FROM tournaments
GROUP BY sport;
```

### 3. Thống kê trận đấu theo giải đấu

```sql
SELECT 
    t.name as 'Giải đấu',
    COUNT(m.id) as 'Tổng trận',
    SUM(CASE WHEN m.status = 'completed' THEN 1 ELSE 0 END) as 'Đã hoàn thành',
    SUM(CASE WHEN m.status = 'scheduled' THEN 1 ELSE 0 END) as 'Sắp diễn ra'
FROM tournaments t
LEFT JOIN matches m ON t.id = m.tournamentId
GROUP BY t.id, t.name
ORDER BY COUNT(m.id) DESC;
```

### 4. Bảng xếp hạng đội trong giải đấu

```sql
SELECT 
    t.name as 'Đội',
    t.logo as 'Logo',
    COUNT(CASE WHEN m.status = 'completed' AND (
        (m.team1Id = t.id AND m.score1 > m.score2) OR
        (m.team2Id = t.id AND m.score2 > m.score1)
    ) THEN 1 END) as 'Thắng',
    COUNT(CASE WHEN m.status = 'completed' AND (
        (m.team1Id = t.id AND m.score1 < m.score2) OR
        (m.team2Id = t.id AND m.score2 < m.score1)
    ) THEN 1 END) as 'Thua',
    COUNT(CASE WHEN m.status = 'completed' AND m.score1 = m.score2 THEN 1 END) as 'Hòa'
FROM teams t
JOIN tournament_teams tt ON t.id = tt.teamId
JOIN matches m ON m.tournamentId = tt.tournamentId
WHERE tt.tournamentId = 1
GROUP BY t.id, t.name, t.logo
ORDER BY Thắng DESC, Hòa DESC;
```

---

## 🔎 QUERY TÌM KIẾM

### 1. Tìm kiếm giải đấu

```sql
-- Tìm theo tên
SELECT * FROM tournaments WHERE name LIKE '%Bóng đá%';

-- Tìm theo môn thể thao
SELECT * FROM tournaments WHERE sport LIKE '%Bóng%';
```

### 2. Tìm kiếm đội

```sql
-- Tìm theo tên
SELECT * FROM teams WHERE name LIKE '%Hà Nội%';
```

### 3. Tìm kiếm cầu thủ

```sql
-- Tìm theo tên
SELECT * FROM players WHERE name LIKE '%Nguyễn%';

-- Tìm theo số áo
SELECT * FROM players WHERE number = 10;
```

### 4. Tìm trận đấu

```sql
-- Tìm trận đấu của một đội
SELECT * FROM matches 
WHERE team1Id = 1 OR team2Id = 1;

-- Tìm trận đấu trong tháng
SELECT * FROM matches 
WHERE MONTH(date) = 3 AND YEAR(date) = 2024;
```

---

## 📝 QUERY CẬP NHẬT DỮ LIỆU

### 1. Cập nhật trạng thái giải đấu

```sql
UPDATE tournaments 
SET status = 'active' 
WHERE id = 1;
```

### 2. Cập nhật thống kê đội

```sql
UPDATE teams 
SET wins = 5, losses = 2, draws = 1 
WHERE id = 1;
```

### 3. Cập nhật kết quả trận đấu

```sql
UPDATE matches 
SET status = 'completed', score1 = 3, score2 = 1 
WHERE id = 1;
```

---

## 🗑️ QUERY XÓA DỮ LIỆU

### ⚠️ CẢNH BÁO: Xóa dữ liệu sẽ không thể khôi phục!

```sql
-- Xóa một giải đấu (sẽ xóa cả trận đấu liên quan do CASCADE)
DELETE FROM tournaments WHERE id = 1;

-- Xóa một đội (sẽ xóa cả cầu thủ và trận đấu liên quan)
DELETE FROM teams WHERE id = 1;

-- Xóa một trận đấu
DELETE FROM matches WHERE id = 1;
```

---

## 💡 CÁC QUERY HỮU ÍCH KHÁC

### 1. Xem trận đấu hôm nay

```sql
SELECT * FROM matches WHERE date = CURDATE();
```

### 2. Xem trận đấu tuần này

```sql
SELECT * FROM matches 
WHERE date BETWEEN DATE_SUB(CURDATE(), INTERVAL 7 DAY) AND CURDATE();
```

### 3. Xem giải đấu sắp kết thúc

```sql
SELECT * FROM tournaments 
WHERE endDate BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY);
```

### 4. Xem trọng tài bận nhất

```sql
SELECT 
    r.name,
    COUNT(m.id) as 'Số trận'
FROM referees r
JOIN matches m ON r.id = m.refereeId
WHERE m.status = 'scheduled'
GROUP BY r.id, r.name
ORDER BY COUNT(m.id) DESC;
```

---

## 🚀 SỬ DỤNG SCRIPT DEMO

Đã tạo script `query_demo.sh` để demo các query phổ biến:

```bash
./query_demo.sh
```

---

## 📌 LƯU Ý

1. **Luôn backup trước khi xóa/sửa dữ liệu**
2. **Dùng WHERE để tránh xóa/sửa nhầm**
3. **Test query với SELECT trước khi UPDATE/DELETE**
4. **Dùng LIMIT khi query dữ liệu lớn**

---

## 🔗 TÀI LIỆU THAM KHẢO

- [MySQL Documentation](https://dev.mysql.com/doc/)
- [SQL Tutorial](https://www.w3schools.com/sql/)

