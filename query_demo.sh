#!/bin/bash

# Script demo các query phổ biến trong database

DB_NAME="sports_tournament_db"
DB_USER="root"

echo "🔍 Kiểm tra kết nối database..."
mysql -u $DB_USER $DB_NAME -e "SELECT 1;" > /dev/null 2>&1

if [ $? -ne 0 ]; then
    echo "❌ Không thể kết nối database"
    echo "💡 Kiểm tra MySQL đang chạy: brew services list | grep mysql"
    exit 1
fi

echo "✅ Đã kết nối database"
echo ""

# Menu
show_menu() {
    echo "════════════════════════════════════════"
    echo "📊 QUERY DATABASE DEMO"
    echo "════════════════════════════════════════"
    echo ""
    echo "1.  Xem tất cả giải đấu"
    echo "2.  Xem tất cả đội bóng"
    echo "3.  Xem tất cả trận đấu"
    echo "4.  Xem trận đấu đã hoàn thành"
    echo "5.  Xem trận đấu sắp diễn ra"
    echo "6.  Xem tất cả trọng tài"
    echo "7.  Xem tất cả cầu thủ"
    echo "8.  Thống kê tổng quan"
    echo "9.  Xem trận đấu với tên đội và giải đấu"
    echo "10. Xem cầu thủ với tên đội"
    echo "11. Xem các đội tham gia giải đấu"
    echo "12. Thống kê theo môn thể thao"
    echo "13. Bảng xếp hạng đội (giải đấu ID=1)"
    echo "14. Xem trận đấu với trọng tài"
    echo "15. Đội thắng nhiều nhất"
    echo "0.  Thoát"
    echo ""
    echo "════════════════════════════════════════"
}

while true; do
    show_menu
    read -p "Chọn chức năng (0-15): " choice
    echo ""
    
    case $choice in
        1)
            echo "📋 Tất cả giải đấu:"
            mysql -u $DB_USER $DB_NAME -e "SELECT id, name, sport, status, startDate, endDate FROM tournaments ORDER BY id;" 2>&1
            ;;
        2)
            echo "⚽ Tất cả đội bóng:"
            mysql -u $DB_USER $DB_NAME -e "SELECT id, name, logo, wins, losses, draws FROM teams ORDER BY wins DESC;" 2>&1
            ;;
        3)
            echo "🏆 Tất cả trận đấu:"
            mysql -u $DB_USER $DB_NAME -e "SELECT id, tournamentId, team1Id, team2Id, date, status, score1, score2 FROM matches ORDER BY date DESC LIMIT 10;" 2>&1
            ;;
        4)
            echo "✅ Trận đấu đã hoàn thành:"
            mysql -u $DB_USER $DB_NAME -e "SELECT id, tournamentId, team1Id, team2Id, date, score1, score2 FROM matches WHERE status = 'completed' ORDER BY date DESC;" 2>&1
            ;;
        5)
            echo "📅 Trận đấu sắp diễn ra:"
            mysql -u $DB_USER $DB_NAME -e "SELECT id, tournamentId, team1Id, team2Id, date, time, venue FROM matches WHERE status = 'scheduled' ORDER BY date ASC LIMIT 10;" 2>&1
            ;;
        6)
            echo "👨‍⚖️ Tất cả trọng tài:"
            mysql -u $DB_USER $DB_NAME -e "SELECT id, name, phone, email, status FROM referees;" 2>&1
            ;;
        7)
            echo "👤 Tất cả cầu thủ:"
            mysql -u $DB_USER $DB_NAME -e "SELECT id, teamId, name, number, position, age FROM players ORDER BY teamId, number LIMIT 20;" 2>&1
            ;;
        8)
            echo "📊 Thống kê tổng quan:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                (SELECT COUNT(*) FROM tournaments) as 'Tổng giải đấu',
                (SELECT COUNT(*) FROM teams) as 'Tổng đội',
                (SELECT COUNT(*) FROM matches) as 'Tổng trận đấu',
                (SELECT COUNT(*) FROM matches WHERE status = 'completed') as 'Trận đã hoàn thành',
                (SELECT COUNT(*) FROM referees) as 'Tổng trọng tài',
                (SELECT COUNT(*) FROM players) as 'Tổng cầu thủ';
            " 2>&1
            ;;
        9)
            echo "🔗 Trận đấu với tên đội và giải đấu:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                m.id,
                t.name as 'Giải đấu',
                t1.name as 'Đội 1',
                t2.name as 'Đội 2',
                m.date as 'Ngày',
                m.status as 'Trạng thái',
                m.score1 as 'Tỷ số 1',
                m.score2 as 'Tỷ số 2'
            FROM matches m
            JOIN tournaments t ON m.tournamentId = t.id
            JOIN teams t1 ON m.team1Id = t1.id
            JOIN teams t2 ON m.team2Id = t2.id
            ORDER BY m.date DESC
            LIMIT 10;
            " 2>&1
            ;;
        10)
            echo "👥 Cầu thủ với tên đội:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                p.id,
                p.name as 'Tên cầu thủ',
                p.number as 'Số áo',
                p.position as 'Vị trí',
                p.age as 'Tuổi',
                t.name as 'Đội bóng'
            FROM players p
            JOIN teams t ON p.teamId = t.id
            ORDER BY t.name, p.number
            LIMIT 20;
            " 2>&1
            ;;
        11)
            read -p "Nhập ID giải đấu (mặc định 1): " tournament_id
            tournament_id=${tournament_id:-1}
            echo "🏆 Các đội tham gia giải đấu ID=$tournament_id:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                t.id as 'ID giải đấu',
                t.name as 'Tên giải đấu',
                tm.name as 'Tên đội',
                tm.logo as 'Logo',
                tm.wins as 'Thắng',
                tm.losses as 'Thua',
                tm.draws as 'Hòa'
            FROM tournaments t
            JOIN tournament_teams tt ON t.id = tt.tournamentId
            JOIN teams tm ON tt.teamId = tm.id
            WHERE t.id = $tournament_id
            ORDER BY tm.wins DESC;
            " 2>&1
            ;;
        12)
            echo "📈 Thống kê theo môn thể thao:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                sport as 'Môn thể thao',
                COUNT(*) as 'Số giải đấu',
                SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as 'Đang diễn ra',
                SUM(CASE WHEN status = 'upcoming' THEN 1 ELSE 0 END) as 'Sắp diễn ra'
            FROM tournaments
            GROUP BY sport;
            " 2>&1
            ;;
        13)
            echo "🏅 Bảng xếp hạng đội (Giải đấu ID=1):"
            mysql -u $DB_USER $DB_NAME -e "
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
            " 2>&1
            ;;
        14)
            echo "👨‍⚖️ Trận đấu với trọng tài:"
            mysql -u $DB_USER $DB_NAME -e "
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
            ORDER BY m.date DESC
            LIMIT 10;
            " 2>&1
            ;;
        15)
            echo "🏆 Đội thắng nhiều nhất:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                id,
                name,
                logo,
                wins as 'Thắng',
                losses as 'Thua',
                draws as 'Hòa',
                (wins + losses + draws) as 'Tổng trận'
            FROM teams
            WHERE (wins + losses + draws) > 0
            ORDER BY wins DESC
            LIMIT 10;
            " 2>&1
            ;;
        0)
            echo "👋 Tạm biệt!"
            exit 0
            ;;
        *)
            echo "❌ Lựa chọn không hợp lệ!"
            ;;
    esac
    
    echo ""
    read -p "Nhấn Enter để tiếp tục..."
    echo ""
done

