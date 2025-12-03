#!/bin/bash

# Script test xóa giải đấu (chỉ để demo, không thực sự xóa)

DB_NAME="sports_tournament_db"
DB_USER="root"

echo "🔍 Kiểm tra kết nối database..."
mysql -u $DB_USER $DB_NAME -e "SELECT 1;" > /dev/null 2>&1

if [ $? -ne 0 ]; then
    echo "❌ Không thể kết nối database"
    exit 1
fi

echo "✅ Đã kết nối database"
echo ""

read -p "Nhập ID giải đấu muốn kiểm tra (mặc định 1): " tournament_id
tournament_id=${tournament_id:-1}

echo ""
echo "📊 Thông tin giải đấu ID=$tournament_id:"
mysql -u $DB_USER $DB_NAME -e "
SELECT 
    id,
    name as 'Tên giải đấu',
    sport as 'Môn thể thao',
    status as 'Trạng thái'
FROM tournaments 
WHERE id = $tournament_id;
" 2>&1

echo ""
echo "📋 Dữ liệu liên quan sẽ bị xóa:"
echo ""

echo "1. Trận đấu liên quan:"
mysql -u $DB_USER $DB_NAME -e "
SELECT 
    COUNT(*) as 'Số trận đấu'
FROM matches 
WHERE tournamentId = $tournament_id;
" 2>&1

mysql -u $DB_USER $DB_NAME -e "
SELECT 
    id,
    team1Id,
    team2Id,
    date,
    status
FROM matches 
WHERE tournamentId = $tournament_id
LIMIT 5;
" 2>&1

echo ""
echo "2. Liên kết đội - giải đấu:"
mysql -u $DB_USER $DB_NAME -e "
SELECT 
    COUNT(*) as 'Số liên kết'
FROM tournament_teams 
WHERE tournamentId = $tournament_id;
" 2>&1

mysql -u $DB_USER $DB_NAME -e "
SELECT 
    tt.id,
    t.name as 'Tên đội'
FROM tournament_teams tt
JOIN teams t ON tt.teamId = t.id
WHERE tt.tournamentId = $tournament_id
LIMIT 5;
" 2>&1

echo ""
echo "════════════════════════════════════════"
echo "💡 LƯU Ý:"
echo "════════════════════════════════════════"
echo ""
echo "Khi xóa giải đấu ID=$tournament_id:"
echo "✅ Giải đấu sẽ bị xóa"
echo "✅ Tất cả trận đấu liên quan sẽ tự động xóa (ON DELETE CASCADE)"
echo "✅ Tất cả liên kết tournament_teams sẽ tự động xóa (ON DELETE CASCADE)"
echo ""
echo "⚠️  Hành động này KHÔNG THỂ hoàn tác!"
echo ""
echo "Để xóa giải đấu, sử dụng giao diện web hoặc:"
echo "mysql -u root $DB_NAME -e \"DELETE FROM tournaments WHERE id = $tournament_id;\""
echo ""

