#!/bin/bash

# Script query dữ liệu từ bảng trận đấu (matches) và trọng tài (referees)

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
    echo "🏆 QUERY TRẬN ĐẤU & TRỌNG TÀI"
    echo "════════════════════════════════════════"
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "  TRẬN ĐẤU (MATCHES)"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "1.  Xem tất cả trận đấu"
    echo "2.  Xem trận đấu với tên đội và giải đấu"
    echo "3.  Xem trận đấu đã hoàn thành"
    echo "4.  Xem trận đấu sắp diễn ra"
    echo "5.  Xem trận đấu theo giải đấu"
    echo "6.  Xem trận đấu theo đội"
    echo "7.  Xem trận đấu theo ngày"
    echo "8.  Xem trận đấu có tỷ số cao nhất"
    echo "9.  Xem trận đấu với trọng tài"
    echo "10. Tìm kiếm trận đấu"
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "  TRỌNG TÀI (REFEREES)"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "11. Xem tất cả trọng tài"
    echo "12. Xem trọng tài đang hoạt động"
    echo "13. Xem trọng tài và số trận đấu"
    echo "14. Xem trọng tài bận nhất"
    echo "15. Xem trọng tài theo ID"
    echo "16. Tìm kiếm trọng tài"
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "  THỐNG KÊ & KẾT HỢP"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "17. Thống kê trận đấu theo giải đấu"
    echo "18. Thống kê trận đấu theo trạng thái"
    echo "19. Thống kê trận đấu theo tháng"
    echo "20. Xem trận đấu hôm nay"
    echo "0.  Thoát"
    echo ""
    echo "════════════════════════════════════════"
}

while true; do
    show_menu
    read -p "Chọn chức năng (0-20): " choice
    echo ""
    
    case $choice in
        1)
            echo "🏆 Tất cả trận đấu:"
            mysql -u $DB_USER $DB_NAME -e "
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
            ORDER BY date DESC
            LIMIT 20;
            " 2>&1
            ;;
        2)
            echo "🔗 Trận đấu với tên đội và giải đấu:"
            mysql -u $DB_USER $DB_NAME -e "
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
            ORDER BY m.date DESC
            LIMIT 15;
            " 2>&1
            ;;
        3)
            echo "✅ Trận đấu đã hoàn thành:"
            mysql -u $DB_USER $DB_NAME -e "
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
            " 2>&1
            ;;
        4)
            echo "📅 Trận đấu sắp diễn ra:"
            mysql -u $DB_USER $DB_NAME -e "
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
            ORDER BY m.date ASC
            LIMIT 15;
            " 2>&1
            ;;
        5)
            read -p "Nhập ID giải đấu (mặc định 1): " tournament_id
            tournament_id=${tournament_id:-1}
            echo "🏆 Trận đấu của giải đấu ID=$tournament_id:"
            mysql -u $DB_USER $DB_NAME -e "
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
            WHERE m.tournamentId = $tournament_id
            ORDER BY m.date DESC;
            " 2>&1
            ;;
        6)
            read -p "Nhập ID đội (mặc định 1): " team_id
            team_id=${team_id:-1}
            echo "⚽ Trận đấu của đội ID=$team_id:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                m.id,
                t.name as 'Giải đấu',
                CASE 
                    WHEN m.team1Id = $team_id THEN t2.name
                    ELSE t1.name
                END as 'Đối thủ',
                m.date as 'Ngày',
                m.status as 'Trạng thái',
                CASE 
                    WHEN m.team1Id = $team_id THEN m.score1
                    ELSE m.score2
                END as 'Tỷ số đội',
                CASE 
                    WHEN m.team1Id = $team_id THEN m.score2
                    ELSE m.score1
                END as 'Tỷ số đối thủ'
            FROM matches m
            JOIN tournaments t ON m.tournamentId = t.id
            JOIN teams t1 ON m.team1Id = t1.id
            JOIN teams t2 ON m.team2Id = t2.id
            WHERE m.team1Id = $team_id OR m.team2Id = $team_id
            ORDER BY m.date DESC;
            " 2>&1
            ;;
        7)
            read -p "Nhập ngày (YYYY-MM-DD, mặc định hôm nay): " match_date
            match_date=${match_date:-$(date +%Y-%m-%d)}
            echo "📅 Trận đấu ngày $match_date:"
            mysql -u $DB_USER $DB_NAME -e "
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
            WHERE m.date = '$match_date'
            ORDER BY m.time;
            " 2>&1
            ;;
        8)
            echo "🔥 Trận đấu có tỷ số cao nhất:"
            mysql -u $DB_USER $DB_NAME -e "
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
            " 2>&1
            ;;
        9)
            echo "👨‍⚖️ Trận đấu với trọng tài:"
            mysql -u $DB_USER $DB_NAME -e "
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
            ORDER BY m.date DESC
            LIMIT 15;
            " 2>&1
            ;;
        10)
            read -p "Nhập từ khóa tìm kiếm (tên đội hoặc giải đấu): " keyword
            echo "🔍 Kết quả tìm kiếm cho '$keyword':"
            mysql -u $DB_USER $DB_NAME -e "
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
            WHERE t.name LIKE '%$keyword%' 
               OR t1.name LIKE '%$keyword%' 
               OR t2.name LIKE '%$keyword%'
            ORDER BY m.date DESC
            LIMIT 10;
            " 2>&1
            ;;
        11)
            echo "👨‍⚖️ Tất cả trọng tài:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                id,
                name as 'Tên',
                phone as 'Số điện thoại',
                email as 'Email',
                experience as 'Kinh nghiệm',
                status as 'Trạng thái'
            FROM referees
            ORDER BY id;
            " 2>&1
            ;;
        12)
            echo "✅ Trọng tài đang hoạt động:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                id,
                name as 'Tên',
                phone as 'Số điện thoại',
                email as 'Email',
                experience as 'Kinh nghiệm'
            FROM referees
            WHERE status = 'active'
            ORDER BY name;
            " 2>&1
            ;;
        13)
            echo "📊 Trọng tài và số trận đấu:"
            mysql -u $DB_USER $DB_NAME -e "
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
            " 2>&1
            ;;
        14)
            echo "🔥 Trọng tài bận nhất:"
            mysql -u $DB_USER $DB_NAME -e "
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
            " 2>&1
            ;;
        15)
            read -p "Nhập ID trọng tài: " referee_id
            echo "🔍 Chi tiết trọng tài ID=$referee_id:"
            mysql -u $DB_USER $DB_NAME -e "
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
            WHERE r.id = $referee_id
            GROUP BY r.id, r.name, r.phone, r.email, r.experience, r.status;
            " 2>&1
            echo ""
            echo "📋 Danh sách trận đấu:"
            mysql -u $DB_USER $DB_NAME -e "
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
            WHERE m.refereeId = $referee_id
            ORDER BY m.date DESC;
            " 2>&1
            ;;
        16)
            read -p "Nhập từ khóa tìm kiếm: " keyword
            echo "🔍 Kết quả tìm kiếm trọng tài cho '$keyword':"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                id,
                name as 'Tên',
                phone as 'Số điện thoại',
                email as 'Email',
                status as 'Trạng thái'
            FROM referees
            WHERE name LIKE '%$keyword%' 
               OR phone LIKE '%$keyword%'
               OR email LIKE '%$keyword%'
            ORDER BY name;
            " 2>&1
            ;;
        17)
            echo "📊 Thống kê trận đấu theo giải đấu:"
            mysql -u $DB_USER $DB_NAME -e "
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
            " 2>&1
            ;;
        18)
            echo "📊 Thống kê trận đấu theo trạng thái:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                status as 'Trạng thái',
                COUNT(*) as 'Số lượng'
            FROM matches
            GROUP BY status
            ORDER BY COUNT(*) DESC;
            " 2>&1
            ;;
        19)
            read -p "Nhập tháng (1-12, mặc định tháng hiện tại): " month
            month=${month:-$(date +%m)}
            echo "📅 Thống kê trận đấu tháng $month:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                DATE_FORMAT(date, '%Y-%m-%d') as 'Ngày',
                COUNT(*) as 'Số trận đấu',
                SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as 'Đã hoàn thành',
                SUM(CASE WHEN status = 'scheduled' THEN 1 ELSE 0 END) as 'Sắp diễn ra'
            FROM matches
            WHERE MONTH(date) = $month
            GROUP BY DATE_FORMAT(date, '%Y-%m-%d')
            ORDER BY date;
            " 2>&1
            ;;
        20)
            echo "📅 Trận đấu hôm nay:"
            mysql -u $DB_USER $DB_NAME -e "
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

