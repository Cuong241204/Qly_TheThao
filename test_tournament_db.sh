#!/bin/bash

# Script kiểm tra xem giải đấu mới có được lưu vào database không

echo "🔍 Kiểm tra kết nối database..."
mysql -u root sports_tournament_db -e "SELECT 1;" > /dev/null 2>&1

if [ $? -ne 0 ]; then
    echo "❌ Không thể kết nối database"
    echo "💡 Kiểm tra MySQL đang chạy: brew services list | grep mysql"
    exit 1
fi

echo "✅ Đã kết nối database"
echo ""

echo "📊 Số lượng giải đấu hiện tại trong database:"
mysql -u root sports_tournament_db -e "SELECT COUNT(*) as 'Tổng số giải đấu' FROM tournaments;" 2>&1

echo ""
echo "📋 Danh sách 5 giải đấu mới nhất:"
mysql -u root sports_tournament_db -e "SELECT id, name, sport, status, createdAt FROM tournaments ORDER BY id DESC LIMIT 5;" 2>&1

echo ""
echo "💡 Hướng dẫn test:"
echo "1. Mở giao diện web: http://localhost:5173"
echo "2. Vào trang 'Giải đấu'"
echo "3. Click 'Thêm giải đấu mới'"
echo "4. Điền thông tin và lưu"
echo "5. Chạy lại script này để xem giải đấu mới đã được thêm vào database"

