-- TẠO CÁC BẢNG
-- ============================================

CREATE TABLE tournaments (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    sport VARCHAR(100) NOT NULL,
    startDate DATE NOT NULL,
    endDate DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'upcoming',
    description TEXT,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE teams (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    logo VARCHAR(10) DEFAULT '⚽',
    wins INTEGER DEFAULT 0,
    losses INTEGER DEFAULT 0,
    draws INTEGER DEFAULT 0,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE referees (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(255),
    experience VARCHAR(100),
    status VARCHAR(20) DEFAULT 'active',
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE players (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    teamId INTEGER NOT NULL,
    name VARCHAR(255) NOT NULL,
    number INTEGER,
    position VARCHAR(100),
    age INTEGER,
    phone VARCHAR(20),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (teamId) REFERENCES teams(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tournament_teams (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    tournamentId INTEGER NOT NULL,
    teamId INTEGER NOT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tournamentId) REFERENCES tournaments(id) ON DELETE CASCADE,
    FOREIGN KEY (teamId) REFERENCES teams(id) ON DELETE CASCADE,
    UNIQUE KEY unique_tournament_team (tournamentId, teamId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE matches (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    tournamentId INTEGER NOT NULL,
    team1Id INTEGER NOT NULL,
    team2Id INTEGER NOT NULL,
    refereeId INTEGER,
    date DATE NOT NULL,
    time TIME,
    venue VARCHAR(255),
    status VARCHAR(20) DEFAULT 'scheduled',
    score1 INTEGER DEFAULT 0,
    score2 INTEGER DEFAULT 0,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (tournamentId) REFERENCES tournaments(id) ON DELETE CASCADE,
    FOREIGN KEY (team1Id) REFERENCES teams(id) ON DELETE CASCADE,
    FOREIGN KEY (team2Id) REFERENCES teams(id) ON DELETE CASCADE,
    FOREIGN KEY (refereeId) REFERENCES referees(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- DỮ LIỆU TEST MỚI (KHÁC FILE CŨ)
-- ============================================

INSERT INTO tournaments (name, sport, startDate, endDate, status, description) VALUES
('Giải Bóng Đá Sinh Viên 2024', 'Bóng đá', '2024-03-01', '2024-06-30', 'active', 'Giải bóng đá thường niên dành cho sinh viên các trường đại học'),
('Giải Cầu Lông Miền Bắc 2024', 'Cầu lông', '2024-04-15', '2024-07-20', 'upcoming', 'Giải cầu lông lớn nhất khu vực miền Bắc với sự tham gia của các vận động viên chuyên nghiệp'),
('Giải Bóng Rổ U20 Quốc Gia', 'Bóng rổ', '2024-05-10', '2024-08-15', 'active', 'Giải bóng rổ dành cho vận động viên U20 trên toàn quốc'),
('Giải Bóng Chuyền Học Đường', 'Bóng chuyền', '2024-06-01', '2024-09-10', 'upcoming', 'Giải bóng chuyền phong trào các trường THPT và đại học'),
('Giải Tennis Mở Rộng 2024', 'Tennis', '2024-05-05', '2024-08-30', 'active', 'Giải tennis quy mô toàn quốc với giải thưởng hấp dẫn'),
('Giải Bơi Lội Mùa Hè', 'Bơi lội', '2024-07-01', '2024-09-30', 'upcoming', 'Giải bơi lội mùa hè dành cho mọi lứa tuổi');

INSERT INTO teams (name, logo, wins, losses, draws) VALUES
('CLB Phượng Hoàng', '🔥', 8, 2, 1),
('CLB Sói Biển', '🐺', 6, 4, 2),
('CLB Chiến Binh', '⚔️', 9, 1, 1),
('CLB Đại Bàng Trắng', '🦅', 7, 3, 1),
('CLB Titan', '🏋️', 10, 0, 1),
('CLB Lửa Đỏ', '🔥', 8, 2, 0),
('CLB Gió Lạnh', '🌬️', 5, 5, 2),
('CLB Sấm Sét', '⚡', 9, 1, 0),
('CLB Hổ Vàng', '🐯', 7, 3, 1),
('CLB Rồng Xanh', '🐉', 6, 4, 1);

INSERT INTO referees (name, phone, email, experience, status) VALUES
('Phạm Quốc Hưng', '0981112222', 'hungpq@example.com', '12 năm', 'active'),
('Ngô Đức Long', '0973334444', 'longnd@example.com', '7 năm', 'active'),
('Bùi Minh Khang', '0965556666', 'khangbm@example.com', '4 năm', 'active'),
('Trần Văn Đức', '0957778888', 'ductv@example.com', '15 năm', 'active'),
('Lê Thị Hoa', '0949990000', 'hoalt@example.com', '9 năm', 'active');

INSERT INTO players (teamId, name, number, position, age, phone) VALUES
(1, 'Trần Minh Hoàng', 9, 'Tiền đạo', 20, '0912345000'),
(1, 'Nguyễn Đức Phát', 6, 'Hậu vệ', 21, '0912345001'),
(1, 'Lê Văn Quang', 10, 'Tiền đạo', 22, '0912345002'),
(2, 'Lê Quốc Đạt', 10, 'Tiền đạo', 22, '0912345003'),
(2, 'Phạm Văn Kiên', 4, 'Tiền vệ', 20, '0912345004'),
(2, 'Hoàng Văn Nam', 7, 'Hậu vệ', 23, '0912345005'),
(3, 'Nguyễn Hoài Nam', 7, 'Hậu vệ', 23, '0912345006'),
(3, 'Đỗ Trọng Tín', 11, 'Tiền đạo', 19, '0912345007'),
(3, 'Bùi Nhật Anh', 8, 'Tiền vệ', 24, '0912345008'),
(4, 'Lê Minh Tùng', 5, 'Hậu vệ', 20, '0912345009'),
(4, 'Vũ Đức Thành', 9, 'Tiền đạo', 21, '0912345010'),
(5, 'Nguyễn Văn Hùng', 10, 'Tiền đạo', 22, '0912345011'),
(5, 'Trần Văn Long', 6, 'Hậu vệ', 20, '0912345012');

INSERT INTO tournament_teams (tournamentId, teamId) VALUES
(1, 1), (1, 2), (1, 3), (1, 4),
(2, 5), (2, 6), (2, 7),
(3, 8), (3, 9), (3, 10),
(4, 1), (4, 3), (4, 5),
(5, 2), (5, 4), (5, 6),
(6, 7), (6, 8), (6, 9), (6, 10);

INSERT INTO matches (tournamentId, team1Id, team2Id, refereeId, date, time, venue, status, score1, score2) VALUES
(1, 1, 2, 1, '2024-03-20', '17:30:00', 'Sân SV1 - Đại học Bách Khoa', 'completed', 3, 1),
(1, 3, 4, 2, '2024-03-21', '18:00:00', 'Sân SV2 - Đại học Kinh tế', 'completed', 2, 2),
(1, 1, 3, 1, '2024-03-25', '19:00:00', 'Sân SV1 - Đại học Bách Khoa', 'scheduled', 0, 0),
(1, 2, 4, 2, '2024-03-26', '17:00:00', 'Sân SV2 - Đại học Kinh tế', 'scheduled', 0, 0),
(2, 5, 6, 3, '2024-04-20', '14:00:00', 'Nhà thi đấu Quận 1', 'scheduled', 0, 0),
(2, 7, 5, 4, '2024-04-22', '15:30:00', 'Nhà thi đấu Quận 3', 'scheduled', 0, 0),
(3, 8, 9, 1, '2024-05-15', '18:00:00', 'Sân bóng rổ Quận 7', 'completed', 85, 72),
(3, 9, 10, 2, '2024-05-16', '19:00:00', 'Sân bóng rổ Quận 7', 'completed', 78, 80),
(3, 8, 10, 3, '2024-05-20', '18:30:00', 'Sân bóng rổ Quận 7', 'scheduled', 0, 0),
(4, 1, 3, 4, '2024-06-10', '16:00:00', 'Sân bóng chuyền Trường THPT A', 'scheduled', 0, 0),
(4, 3, 5, 5, '2024-06-12', '17:00:00', 'Sân bóng chuyền Trường THPT B', 'scheduled', 0, 0),
(5, 2, 4, 1, '2024-05-20', '09:00:00', 'Sân tennis Quận 2', 'completed', 6, 4),
(5, 4, 6, 2, '2024-05-22', '10:00:00', 'Sân tennis Quận 2', 'scheduled', 0, 0),
(6, 7, 8, 3, '2024-07-10', '08:00:00', 'Bể bơi Quận 1', 'scheduled', 0, 0),
(6, 9, 10, 4, '2024-07-12', '09:00:00', 'Bể bơi Quận 3', 'scheduled', 0, 0);





