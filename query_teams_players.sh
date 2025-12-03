#!/bin/bash

# Script query dữ liệu từ bảng đội bóng (teams) và thành viên đội bóng (players)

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
    echo "⚽ QUERY ĐỘI BÓNG & THÀNH VIÊN"
    echo "════════════════════════════════════════"
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "  ĐỘI BÓNG (TEAMS)"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "1.  Xem tất cả đội bóng"
    echo "2.  Xem đội bóng với thống kê"
    echo "3.  Xem đội thắng nhiều nhất"
    echo "4.  Xem đội theo ID"
    echo "5.  Tìm kiếm đội theo tên"
    echo "6.  Xem đội có tỷ lệ thắng cao nhất"
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "  THÀNH VIÊN ĐỘI BÓNG (PLAYERS)"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "7.  Xem tất cả cầu thủ"
    echo "8.  Xem cầu thủ với tên đội"
    echo "9.  Xem cầu thủ của một đội"
    echo "10. Xem cầu thủ theo vị trí"
    echo "11. Xem cầu thủ theo độ tuổi"
    echo "12. Tìm kiếm cầu thủ theo tên"
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "  THỐNG KÊ & KẾT HỢP"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "13. Thống kê số cầu thủ mỗi đội"
    echo "14. Xem đội và danh sách cầu thủ"
    echo "15. Thống kê cầu thủ theo vị trí"
    echo "16. Xem đội có nhiều cầu thủ nhất"
    echo "0.  Thoát"
    echo ""
    echo "════════════════════════════════════════"
}

while true; do
    show_menu
    read -p "Chọn chức năng (0-16): " choice
    echo ""
    
    case $choice in
        1)
            echo "⚽ Tất cả đội bóng:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                id,
                name as 'Tên đội',
                logo as 'Logo',
                wins as 'Thắng',
                losses as 'Thua',
                draws as 'Hòa'
            FROM teams 
            ORDER BY id;
            " 2>&1
            ;;
        2)
            echo "📊 Đội bóng với thống kê:"
            mysql -u $DB_USER $DB_NAME -e "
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
            " 2>&1
            ;;
        3)
            echo "🏆 Đội thắng nhiều nhất:"
            mysql -u $DB_USER $DB_NAME -e "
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
            " 2>&1
            ;;
        4)
            read -p "Nhập ID đội: " team_id
            echo "🔍 Chi tiết đội ID=$team_id:"
            mysql -u $DB_USER $DB_NAME -e "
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
            WHERE id = $team_id;
            " 2>&1
            ;;
        5)
            read -p "Nhập từ khóa tìm kiếm: " keyword
            echo "🔍 Kết quả tìm kiếm cho '$keyword':"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                id,
                name as 'Tên đội',
                logo as 'Logo',
                wins as 'Thắng',
                losses as 'Thua',
                draws as 'Hòa'
            FROM teams 
            WHERE name LIKE '%$keyword%'
            ORDER BY id;
            " 2>&1
            ;;
        6)
            echo "📈 Đội có tỷ lệ thắng cao nhất:"
            mysql -u $DB_USER $DB_NAME -e "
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
            " 2>&1
            ;;
        7)
            echo "👤 Tất cả cầu thủ:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                id,
                teamId as 'ID đội',
                name as 'Tên cầu thủ',
                number as 'Số áo',
                position as 'Vị trí',
                age as 'Tuổi'
            FROM players 
            ORDER BY teamId, number
            LIMIT 20;
            " 2>&1
            ;;
        8)
            echo "👥 Cầu thủ với tên đội:"
            mysql -u $DB_USER $DB_NAME -e "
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
            ORDER BY t.name, p.number
            LIMIT 20;
            " 2>&1
            ;;
        9)
            read -p "Nhập ID đội (mặc định 1): " team_id
            team_id=${team_id:-1}
            echo "👥 Cầu thủ của đội ID=$team_id:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                p.id,
                p.name as 'Tên cầu thủ',
                p.number as 'Số áo',
                p.position as 'Vị trí',
                p.age as 'Tuổi',
                p.phone as 'Số điện thoại',
                t.name as 'Đội bóng'
            FROM players p
            JOIN teams t ON p.teamId = t.id
            WHERE p.teamId = $team_id
            ORDER BY p.number;
            " 2>&1
            ;;
        10)
            read -p "Nhập vị trí (Tiền đạo, Tiền vệ, Hậu vệ, Thủ môn): " position
            position=${position:-Tiền đạo}
            echo "⚽ Cầu thủ ở vị trí '$position':"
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
            WHERE p.position = '$position'
            ORDER BY t.name, p.number;
            " 2>&1
            ;;
        11)
            read -p "Nhập độ tuổi tối thiểu (mặc định 18): " min_age
            read -p "Nhập độ tuổi tối đa (mặc định 25): " max_age
            min_age=${min_age:-18}
            max_age=${max_age:-25}
            echo "👤 Cầu thủ từ $min_age đến $max_age tuổi:"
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
            WHERE p.age BETWEEN $min_age AND $max_age
            ORDER BY p.age, t.name;
            " 2>&1
            ;;
        12)
            read -p "Nhập từ khóa tìm kiếm: " keyword
            echo "🔍 Kết quả tìm kiếm cầu thủ cho '$keyword':"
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
            WHERE p.name LIKE '%$keyword%'
            ORDER BY t.name, p.number;
            " 2>&1
            ;;
        13)
            echo "📊 Thống kê số cầu thủ mỗi đội:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                t.id,
                t.name as 'Đội bóng',
                t.logo as 'Logo',
                COUNT(p.id) as 'Số cầu thủ'
            FROM teams t
            LEFT JOIN players p ON t.id = p.teamId
            GROUP BY t.id, t.name, t.logo
            ORDER BY COUNT(p.id) DESC;
            " 2>&1
            ;;
        14)
            read -p "Nhập ID đội (mặc định 1): " team_id
            team_id=${team_id:-1}
            echo "⚽ Đội bóng và danh sách cầu thủ (ID=$team_id):"
            echo ""
            echo "📋 Thông tin đội:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                id,
                name as 'Tên đội',
                logo as 'Logo',
                wins as 'Thắng',
                losses as 'Thua',
                draws as 'Hòa'
            FROM teams 
            WHERE id = $team_id;
            " 2>&1
            echo ""
            echo "👥 Danh sách cầu thủ:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                p.id,
                p.name as 'Tên cầu thủ',
                p.number as 'Số áo',
                p.position as 'Vị trí',
                p.age as 'Tuổi'
            FROM players p
            WHERE p.teamId = $team_id
            ORDER BY p.number;
            " 2>&1
            ;;
        15)
            echo "📊 Thống kê cầu thủ theo vị trí:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                position as 'Vị trí',
                COUNT(*) as 'Số lượng'
            FROM players
            WHERE position IS NOT NULL
            GROUP BY position
            ORDER BY COUNT(*) DESC;
            " 2>&1
            ;;
        16)
            echo "🏆 Đội có nhiều cầu thủ nhất:"
            mysql -u $DB_USER $DB_NAME -e "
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

