#!/bin/bash

# Script query dữ liệu từ bảng giải đấu (tournaments)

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
    echo "🏆 QUERY BẢNG GIẢI ĐẤU (TOURNAMENTS)"
    echo "════════════════════════════════════════"
    echo ""
    echo "1.  Xem tất cả giải đấu"
    echo "2.  Xem giải đấu với định dạng đẹp"
    echo "3.  Đếm số lượng giải đấu"
    echo "4.  Xem giải đấu theo trạng thái"
    echo "5.  Xem giải đấu theo môn thể thao"
    echo "6.  Xem giải đấu đang diễn ra"
    echo "7.  Xem giải đấu sắp diễn ra"
    echo "8.  Xem giải đấu mới nhất"
    echo "9.  Tìm giải đấu theo tên"
    echo "10. Xem giải đấu theo ID"
    echo "11. Xem giải đấu trong khoảng thời gian"
    echo "12. Xem giải đấu sắp kết thúc"
    echo "13. Xem chi tiết giải đấu (có mô tả)"
    echo "14. Thống kê giải đấu theo môn thể thao"
    echo "15. Xem giải đấu có thời gian dài nhất"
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
            mysql -u $DB_USER $DB_NAME -e "SELECT * FROM tournaments ORDER BY id;" 2>&1
            ;;
        2)
            echo "📋 Giải đấu với định dạng đẹp:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                id as 'ID',
                name as 'Tên giải đấu',
                sport as 'Môn thể thao',
                status as 'Trạng thái',
                startDate as 'Ngày bắt đầu',
                endDate as 'Ngày kết thúc',
                createdAt as 'Ngày tạo'
            FROM tournaments 
            ORDER BY id;
            " 2>&1
            ;;
        3)
            echo "📊 Tổng số giải đấu:"
            mysql -u $DB_USER $DB_NAME -e "SELECT COUNT(*) as 'Tổng số giải đấu' FROM tournaments;" 2>&1
            ;;
        4)
            echo "📊 Giải đấu theo trạng thái:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                status as 'Trạng thái',
                COUNT(*) as 'Số lượng'
            FROM tournaments 
            GROUP BY status
            ORDER BY COUNT(*) DESC;
            " 2>&1
            ;;
        5)
            echo "📊 Giải đấu theo môn thể thao:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                sport as 'Môn thể thao',
                COUNT(*) as 'Số lượng'
            FROM tournaments 
            GROUP BY sport 
            ORDER BY COUNT(*) DESC;
            " 2>&1
            ;;
        6)
            echo "✅ Giải đấu đang diễn ra:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                id,
                name as 'Tên giải đấu',
                sport as 'Môn thể thao',
                startDate as 'Ngày bắt đầu',
                endDate as 'Ngày kết thúc'
            FROM tournaments 
            WHERE status = 'active' 
            ORDER BY startDate;
            " 2>&1
            ;;
        7)
            echo "📅 Giải đấu sắp diễn ra:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                id,
                name as 'Tên giải đấu',
                sport as 'Môn thể thao',
                startDate as 'Ngày bắt đầu',
                endDate as 'Ngày kết thúc'
            FROM tournaments 
            WHERE status = 'upcoming' 
            ORDER BY startDate;
            " 2>&1
            ;;
        8)
            echo "🆕 Giải đấu mới nhất:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                id,
                name as 'Tên giải đấu',
                sport as 'Môn thể thao',
                status as 'Trạng thái',
                createdAt as 'Ngày tạo'
            FROM tournaments 
            ORDER BY createdAt DESC 
            LIMIT 5;
            " 2>&1
            ;;
        9)
            read -p "Nhập từ khóa tìm kiếm: " keyword
            echo "🔍 Kết quả tìm kiếm cho '$keyword':"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                id,
                name as 'Tên giải đấu',
                sport as 'Môn thể thao',
                status as 'Trạng thái'
            FROM tournaments 
            WHERE name LIKE '%$keyword%' OR sport LIKE '%$keyword%'
            ORDER BY id;
            " 2>&1
            ;;
        10)
            read -p "Nhập ID giải đấu: " tournament_id
            echo "🔍 Chi tiết giải đấu ID=$tournament_id:"
            mysql -u $DB_USER $DB_NAME -e "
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
            WHERE id = $tournament_id;
            " 2>&1
            ;;
        11)
            read -p "Nhập ngày bắt đầu (YYYY-MM-DD): " start_date
            read -p "Nhập ngày kết thúc (YYYY-MM-DD): " end_date
            echo "📅 Giải đấu từ $start_date đến $end_date:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                id,
                name as 'Tên giải đấu',
                sport as 'Môn thể thao',
                startDate as 'Ngày bắt đầu',
                endDate as 'Ngày kết thúc',
                status as 'Trạng thái'
            FROM tournaments 
            WHERE startDate BETWEEN '$start_date' AND '$end_date'
               OR endDate BETWEEN '$start_date' AND '$end_date'
            ORDER BY startDate;
            " 2>&1
            ;;
        12)
            echo "⏰ Giải đấu sắp kết thúc (trong 30 ngày tới):"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                id,
                name as 'Tên giải đấu',
                sport as 'Môn thể thao',
                endDate as 'Ngày kết thúc',
                DATEDIFF(endDate, CURDATE()) as 'Còn lại (ngày)',
                status as 'Trạng thái'
            FROM tournaments 
            WHERE endDate BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)
            ORDER BY endDate;
            " 2>&1
            ;;
        13)
            echo "📝 Chi tiết giải đấu (có mô tả):"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                id,
                name as 'Tên giải đấu',
                sport as 'Môn thể thao',
                status as 'Trạng thái',
                startDate as 'Ngày bắt đầu',
                endDate as 'Ngày kết thúc',
                description as 'Mô tả'
            FROM tournaments 
            WHERE description IS NOT NULL AND description != ''
            ORDER BY id;
            " 2>&1
            ;;
        14)
            echo "📈 Thống kê giải đấu theo môn thể thao:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                sport as 'Môn thể thao',
                COUNT(*) as 'Tổng số',
                SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as 'Đang diễn ra',
                SUM(CASE WHEN status = 'upcoming' THEN 1 ELSE 0 END) as 'Sắp diễn ra',
                SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as 'Đã kết thúc'
            FROM tournaments 
            GROUP BY sport
            ORDER BY COUNT(*) DESC;
            " 2>&1
            ;;
        15)
            echo "⏱️ Giải đấu có thời gian dài nhất:"
            mysql -u $DB_USER $DB_NAME -e "
            SELECT 
                id,
                name as 'Tên giải đấu',
                sport as 'Môn thể thao',
                startDate as 'Ngày bắt đầu',
                endDate as 'Ngày kết thúc',
                DATEDIFF(endDate, startDate) as 'Thời gian (ngày)',
                status as 'Trạng thái'
            FROM tournaments 
            ORDER BY DATEDIFF(endDate, startDate) DESC
            LIMIT 5;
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

