#!/bin/bash

# Script import database - Phiên bản cải tiến
# Cách dùng: ./import_db_fixed.sh ten_file.sql

set -e  # Dừng ngay khi có lỗi

SQL_FILE=$1

# Kiểm tra tham số
if [ -z "$SQL_FILE" ]; then
    echo "❌ Vui lòng cung cấp tên file SQL"
    echo "Cách dùng: ./import_db_fixed.sh ten_file.sql"
    exit 1
fi

# Kiểm tra file tồn tại
if [ ! -f "$SQL_FILE" ]; then
    echo "❌ File $SQL_FILE không tồn tại"
    echo "📁 Các file SQL có sẵn:"
    ls -1 *.sql 2>/dev/null || echo "   (Không có file .sql nào)"
    exit 1
fi

# Kiểm tra MySQL đang chạy
echo "🔍 Kiểm tra MySQL..."
if ! mysql -u root -e "SELECT 1;" > /dev/null 2>&1; then
    echo "❌ MySQL chưa chạy hoặc không thể kết nối"
    echo "💡 Khởi động MySQL: brew services start mysql"
    exit 1
fi
echo "✅ MySQL đang chạy"

# Backup database cũ
echo ""
echo "🔄 Bước 1: Đang backup database cũ (nếu có)..."
if mysql -u root -e "USE sports_tournament_db;" > /dev/null 2>&1; then
    BACKUP_FILE="backup_$(date +%Y%m%d_%H%M%S).sql"
    if mysqldump -u root sports_tournament_db > "$BACKUP_FILE" 2>/dev/null; then
        echo "✅ Đã backup vào: $BACKUP_FILE"
    else
        echo "⚠️  Không thể backup (bỏ qua)"
    fi
else
    echo "ℹ️  Database chưa tồn tại, bỏ qua backup"
fi

# Xóa database cũ
echo ""
echo "🗑️  Bước 2: Đang xóa database cũ..."
if mysql -u root -e "DROP DATABASE IF EXISTS sports_tournament_db;" 2>&1; then
    echo "✅ Đã xóa database cũ"
else
    echo "⚠️  Không thể xóa (có thể database chưa tồn tại)"
fi

# Tạo database mới
echo ""
echo "✨ Bước 3: Đang tạo database mới..."
if ! mysql -u root -e "CREATE DATABASE sports_tournament_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" 2>&1; then
    echo "❌ Không thể tạo database"
    echo "💡 Kiểm tra quyền MySQL hoặc database đã tồn tại"
    exit 1
fi
echo "✅ Đã tạo database mới"

# Import file SQL
echo ""
echo "📥 Bước 4: Đang import file SQL: $SQL_FILE"
IMPORT_OUTPUT=$(mysql -u root sports_tournament_db --default-character-set=utf8mb4 < "$SQL_FILE" 2>&1)
IMPORT_EXIT_CODE=$?

if [ $IMPORT_EXIT_CODE -ne 0 ]; then
    echo "❌ Có lỗi xảy ra khi import!"
    echo ""
    echo "📋 Chi tiết lỗi:"
    echo "$IMPORT_OUTPUT" | head -20
    echo ""
    echo "🔍 Kiểm tra:"
    echo "1. File SQL có đúng định dạng không?"
    echo "2. File SQL có lệnh CREATE DATABASE không? (Nếu có, xóa dòng đó)"
    echo "3. File SQL có đầy đủ DROP TABLE IF EXISTS trước CREATE TABLE không?"
    echo "4. MySQL đang chạy: brew services list | grep mysql"
    exit 1
fi

echo "✅ Đã import thành công!"

# Kiểm tra dữ liệu
echo ""
echo "📊 Bước 5: Kiểm tra dữ liệu..."
echo ""

# Kiểm tra từng bảng
ERROR_COUNT=0

check_table() {
    TABLE_NAME=$1
    DISPLAY_NAME=$2
    COUNT=$(mysql -u root sports_tournament_db -e "SELECT COUNT(*) FROM $TABLE_NAME;" 2>/dev/null | tail -1)
    if [ $? -eq 0 ] && [ ! -z "$COUNT" ]; then
        echo "✅ $DISPLAY_NAME: $COUNT"
    else
        echo "❌ $DISPLAY_NAME: Lỗi hoặc bảng không tồn tại"
        ERROR_COUNT=$((ERROR_COUNT + 1))
    fi
}

check_table "tournaments" "Số giải đấu"
check_table "teams" "Số đội"
check_table "matches" "Số trận đấu"
check_table "referees" "Số trọng tài"
check_table "players" "Số cầu thủ"

if [ $ERROR_COUNT -gt 0 ]; then
    echo ""
    echo "⚠️  Có $ERROR_COUNT bảng bị lỗi. Kiểm tra lại file SQL."
fi

# Restart backend
echo ""
echo "🔄 Bước 6: Đang restart backend..."
pkill -f "node.*server.js" 2>/dev/null || true
sleep 1

# Lấy đường dẫn tuyệt đối của thư mục server
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SERVER_DIR="$SCRIPT_DIR/server"

if [ ! -d "$SERVER_DIR" ]; then
    echo "⚠️  Không tìm thấy thư mục server, bỏ qua restart"
else
    cd "$SERVER_DIR"
    nohup npm start > /dev/null 2>&1 &
    BACKEND_PID=$!
    sleep 3
    
    # Kiểm tra backend đã chạy chưa
    if curl -s http://localhost:3001/api/tournaments > /dev/null 2>&1; then
        echo "✅ Backend đã khởi động thành công (PID: $BACKEND_PID)"
    else
        echo "⚠️  Backend có thể chưa khởi động hoàn toàn"
        echo "💡 Kiểm tra thủ công: cd server && npm start"
    fi
fi

# Hoàn tất
echo ""
echo "✅ Hoàn tất!"
echo ""
echo "📝 Các bước tiếp theo:"
echo "1. Kiểm tra backend: curl http://localhost:3001/api/tournaments"
echo "2. Mở trình duyệt: http://localhost:5173"
echo "3. Nhấn F5 để refresh và xem dữ liệu mới"



