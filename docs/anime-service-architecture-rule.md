# R1:

Một source không có quá 1 outgoing relation
cùng type.

# R2:

Một target không có quá 1 incoming relation
cùng type.

# R3:

Không được duplicate cùng
(source, target, type).

# R4:

Source != target.

# R5:

Các type timeline như SEQUEL không được tạo cycle.

# R6:

Update relation chỉ thay đổi relation đang update,
không tự cascade sang các relation phía sau.

# R7:

Delete movie chỉ xóa movie + các relation nối trực tiếp
vào movie đó.

# R8:

Rewire là business operation riêng,
không phải side effect của update/delete.

# R9:

Thứ tự trong series không suy ra bắt buộc từ relation graph;
nếu cần thứ tự rõ ràng thì dùng Series + SeriesMovie.order.
