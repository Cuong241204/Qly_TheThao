# ⚽ Hướng Dẫn Query Bảng Đội Bóng & Thành Viên

## 📋 Cấu Trúc Bảng

### Bảng TEAMS (Đội bóng)
- `id` - ID đội (tự động tăng)
- `name` - Tên đội
- `logo` - Logo đội (emoji)
- `wins` - Số trận thắng
- `losses` - Số trận thua
- `draws` - Số trận hòa
- `createdAt` - Ngày tạo
- `updatedAt` - Ngày cập nhật

### Bảng PLAYERS (Thành viên đội bóng)
- `id` - ID cầu thủ (tự động tăng)
- `teamId` - ID đội (khóa ngoại)
- `name` - Tên cầu thủ
- `number` - Số áo
- `position` - Vị trí (Tiền đạo, Tiền vệ, Hậu vệ, Thủ môn)
- `age` - Tuổi
- `phone` - Số điện thoại
- `createdAt` - Ngày tạo
- `updatedAt` - Ngày cập nhật

---

## ⚽ QUERY BẢNG ĐỘI BÓNG (TEAMS)

### 1. Xem tất cả đội bóng

```sql
SELECT * FROM teams;
```

**Với định dạng đẹp:**
```sql
SELECT 
    id,
    name as 'Tên đội',
    logo as 'Logo',
    wins as 'Thắng',
    losses as 'Thua',
    draws as 'Hòa'
FROM teams
ORDER BY id;
```

**Chạy trong terminal:**
```bash
mysql -u root sports_tournament_db -e "SELECT * FROM teams;"
```

---

### 2. Xem đội bóng với thống kê

```sql
SELECT 
    id,
    name as 'Tên đội',
    logo as 'Logo',
    wins as 'Thắng',
    losses as 'Thua',
    draws as 'Hòa',
    (wins + losses + draws) as 'Tổng trận'
FROM teams
ORDER BY wins DESC;
```

---

### 3. Xem đội thắng nhiều nhất

```sql
SELECT 
    id,
    name as 'Tên đội',
    logo as 'Logo',
    wins as 'Thắng',
    losses as 'Thua',
    draws as 'Hòa',
    (wins + losses + draws) as 'Tổng trận'
FROM teams
WHERE (wins + losses + draws) > 0
ORDER BY wins DESC
LIMIT 10;
```

---

### 4. Xem đội có tỷ lệ thắng cao nhất

```sql
SELECT 
    id,
    name as 'Tên đội',
    wins as 'Thắng',
    losses as 'Thua',
    draws as 'Hòa',
    (wins + losses + draws) as 'Tổng trận',
    ROUND(wins * 100.0 / NULLIF(wins + losses + draws, 0), 2) as 'Tỷ lệ thắng (%)'
FROM teams
WHERE (wins + losses + draws) > 0
ORDER BY (wins * 100.0 / NULLIF(wins + losses + draws, 0)) DESC
LIMIT 10;
```

---

### 5. Xem đội theo ID

```sql
SELECT * FROM teams WHERE id = 1;
```

**Với đầy đủ thông tin:**
```sql
SELECT 
    id,
    name as 'Tên đội',
    logo as 'Logo',
    wins as 'Thắng',
    losses as 'Thua',
    draws as 'Hòa',
    (wins + losses + draws) as 'Tổng trận',
    createdAt as 'Ngày tạo'
FROM teams
WHERE id = 1;
```

---

### 6. Tìm kiếm đội theo tên

```sql
SELECT * FROM teams WHERE name LIKE '%Hà Nội%';
```

```sql
SELECT * FROM teams WHERE name LIKE '%Bách Khoa%';
```

---

## 👤 QUERY BẢNG THÀNH VIÊN ĐỘI BÓNG (PLAYERS)

### 1. Xem tất cả cầu thủ

```sql
SELECT * FROM players;
```

**Với định dạng đẹp:**
```sql
SELECT 
    id,
    teamId as 'ID đội',
    name as 'Tên cầu thủ',
    number as 'Số áo',
    position as 'Vị trí',
    age as 'Tuổi'
FROM players
ORDER BY teamId, number;
```

---

### 2. Xem cầu thủ với tên đội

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

---

### 3. Xem cầu thủ của một đội

```sql
SELECT 
    p.id,
    p.name as 'Tên cầu thủ',
    p.number as 'Số áo',
    p.position as 'Vị trí',
    p.age as 'Tuổi',
    p.phone as 'Số điện thoại'
FROM players p
WHERE p.teamId = 1
ORDER BY p.number;
```

**Với tên đội:**
```sql
SELECT 
    p.id,
    p.name as 'Tên cầu thủ',
    p.number as 'Số áo',
    p.position as 'Vị trí',
    p.age as 'Tuổi',
    t.name as 'Đội bóng'
FROM players p
JOIN teams t ON p.teamId = t.id
WHERE p.teamId = 1
ORDER BY p.number;
```

---

### 4. Xem cầu thủ theo vị trí

```sql
SELECT 
    p.id,
    p.name as 'Tên cầu thủ',
    p.number as 'Số áo',
    p.position as 'Vị trí',
    p.age as 'Tuổi',
    t.name as 'Đội bóng'
FROM players p
JOIN teams t ON p.teamId = t.id
WHERE p.position = 'Tiền đạo'
ORDER BY t.name, p.number;
```

**Các vị trí phổ biến:**
- `Tiền đạo`
- `Tiền vệ`
- `Hậu vệ`
- `Thủ môn`

---

### 5. Xem cầu thủ theo độ tuổi

```sql
-- Cầu thủ từ 18-25 tuổi
SELECT 
    p.id,
    p.name as 'Tên cầu thủ',
    p.number as 'Số áo',
    p.position as 'Vị trí',
    p.age as 'Tuổi',
    t.name as 'Đội bóng'
FROM players p
JOIN teams t ON p.teamId = t.id
WHERE p.age BETWEEN 18 AND 25
ORDER BY p.age, t.name;
```

**Cầu thủ trẻ (dưới 20 tuổi):**
```sql
SELECT * FROM players WHERE age < 20 ORDER BY age;
```

**Cầu thủ trên 25 tuổi:**
```sql
SELECT * FROM players WHERE age > 25 ORDER BY age DESC;
```

---

### 6. Tìm kiếm cầu thủ theo tên

```sql
SELECT 
    p.id,
    p.name as 'Tên cầu thủ',
    p.number as 'Số áo',
    p.position as 'Vị trí',
    p.age as 'Tuổi',
    t.name as 'Đội bóng'
FROM players p
JOIN teams t ON p.teamId = t.id
WHERE p.name LIKE '%Nguyễn%'
ORDER BY t.name, p.number;
```

---

### 7. Xem cầu thủ theo số áo

```sql
-- Cầu thủ số 10
SELECT 
    p.name as 'Tên cầu thủ',
    p.number as 'Số áo',
    t.name as 'Đội bóng'
FROM players p
JOIN teams t ON p.teamId = t.id
WHERE p.number = 10;
```

---

## 📊 QUERY THỐNG KÊ & KẾT HỢP

### 1. Thống kê số cầu thủ mỗi đội

```sql
SELECT 
    t.id,
    t.name as 'Đội bóng',
    t.logo as 'Logo',
    COUNT(p.id) as 'Số cầu thủ'
FROM teams t
LEFT JOIN players p ON t.id = p.teamId
GROUP BY t.id, t.name, t.logo
ORDER BY COUNT(p.id) DESC;
```

---

### 2. Xem đội và danh sách cầu thủ

```sql
-- Thông tin đội
SELECT * FROM teams WHERE id = 1;

-- Danh sách cầu thủ
SELECT 
    p.id,
    p.name as 'Tên cầu thủ',
    p.number as 'Số áo',
    p.position as 'Vị trí',
    p.age as 'Tuổi'
FROM players p
WHERE p.teamId = 1
ORDER BY p.number;
```

**Kết hợp trong một query:**
```sql
SELECT 
    t.name as 'Đội bóng',
    t.logo as 'Logo',
    p.name as 'Cầu thủ',
    p.number as 'Số áo',
    p.position as 'Vị trí'
FROM teams t
LEFT JOIN players p ON t.id = p.teamId
WHERE t.id = 1
ORDER BY p.number;
```

---

### 3. Thống kê cầu thủ theo vị trí

```sql
SELECT 
    position as 'Vị trí',
    COUNT(*) as 'Số lượng'
FROM players
WHERE position IS NOT NULL
GROUP BY position
ORDER BY COUNT(*) DESC;
```

**Theo đội:**
```sql
SELECT 
    t.name as 'Đội bóng',
    p.position as 'Vị trí',
    COUNT(*) as 'Số lượng'
FROM players p
JOIN teams t ON p.teamId = t.id
WHERE p.position IS NOT NULL
GROUP BY t.name, p.position
ORDER BY t.name, COUNT(*) DESC;
```

---

### 4. Đội có nhiều cầu thủ nhất

```sql
SELECT 
    t.id,
    t.name as 'Đội bóng',
    t.logo as 'Logo',
    COUNT(p.id) as 'Số cầu thủ'
FROM teams t
LEFT JOIN players p ON t.id = p.teamId
GROUP BY t.id, t.name, t.logo
HAVING COUNT(p.id) > 0
ORDER BY COUNT(p.id) DESC
LIMIT 10;
```

---

### 5. Thống kê độ tuổi trung bình mỗi đội

```sql
SELECT 
    t.name as 'Đội bóng',
    COUNT(p.id) as 'Số cầu thủ',
    ROUND(AVG(p.age), 1) as 'Độ tuổi trung bình',
    MIN(p.age) as 'Tuổi nhỏ nhất',
    MAX(p.age) as 'Tuổi lớn nhất'
FROM teams t
LEFT JOIN players p ON t.id = p.teamId
WHERE p.age IS NOT NULL
GROUP BY t.id, t.name
ORDER BY AVG(p.age);
```

---

### 6. Xem đội và thống kê đầy đủ

```sql
SELECT 
    t.id,
    t.name as 'Đội bóng',
    t.logo as 'Logo',
    t.wins as 'Thắng',
    t.losses as 'Thua',
    t.draws as 'Hòa',
    COUNT(DISTINCT p.id) as 'Số cầu thủ',
    COUNT(DISTINCT m.id) as 'Số trận đấu'
FROM teams t
LEFT JOIN players p ON t.id = p.teamId
LEFT JOIN matches m ON (m.team1Id = t.id OR m.team2Id = t.id)
GROUP BY t.id, t.name, t.logo, t.wins, t.losses, t.draws
ORDER BY t.wins DESC;
```

---

## 🚀 SỬ DỤNG SCRIPT

Đã tạo script `query_teams_players.sh` với menu tương tác:

```bash
./query_teams_players.sh
```

Script có 16 chức năng query phổ biến cho cả hai bảng.

---

## 💡 VÍ DỤ THỰC TẾ

### Ví dụ 1: Xem đội bóng và tất cả cầu thủ

```sql
-- Bước 1: Xem danh sách đội
SELECT id, name FROM teams;

-- Bước 2: Xem cầu thủ của đội ID=1
SELECT 
    p.name,
    p.number,
    p.position,
    t.name as 'Đội'
FROM players p
JOIN teams t ON p.teamId = t.id
WHERE t.id = 1
ORDER BY p.number;
```

---

### Ví dụ 2: Tìm cầu thủ số 10

```sql
SELECT 
    p.name as 'Tên cầu thủ',
    p.number as 'Số áo',
    t.name as 'Đội bóng'
FROM players p
JOIN teams t ON p.teamId = t.id
WHERE p.number = 10;
```

---

### Ví dụ 3: Thống kê đội bóng đầy đủ

```sql
SELECT 
    t.name as 'Đội bóng',
    t.wins as 'Thắng',
    t.losses as 'Thua',
    t.draws as 'Hòa',
    COUNT(DISTINCT p.id) as 'Số cầu thủ',
    COUNT(DISTINCT CASE WHEN p.position = 'Tiền đạo' THEN p.id END) as 'Số tiền đạo'
FROM teams t
LEFT JOIN players p ON t.id = p.teamId
GROUP BY t.id, t.name, t.wins, t.losses, t.draws
ORDER BY t.wins DESC;
```

---

## 📌 LƯU Ý

1. **Luôn dùng JOIN** khi cần thông tin từ nhiều bảng
2. **Dùng LEFT JOIN** để bao gồm cả đội không có cầu thủ
3. **Dùng WHERE** để lọc dữ liệu cụ thể
4. **Dùng GROUP BY** khi thống kê
5. **Dùng ORDER BY** để sắp xếp kết quả

---

## 🔗 XEM THÊM

- File hướng dẫn đầy đủ: `HUONG_DAN_QUERY_DATABASE.md`
- Script demo tất cả bảng: `query_demo.sh`
- Script query đội bóng & cầu thủ: `query_teams_players.sh`

