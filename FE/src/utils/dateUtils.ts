import dayjs from 'dayjs';
import 'dayjs/locale/vi';
// 👇 1. Import plugin relativeTime
import relativeTime from 'dayjs/plugin/relativeTime'; 

// 👇 2. Kích hoạt plugin
dayjs.extend(relativeTime);

// Thiết lập ngôn ngữ tiếng Việt
dayjs.locale('vi');

/**
 * Format date thành DD/MM/YYYY
 */
export const formatDate = (date: string | Date): string => {
    return dayjs(date).format('DD/MM/YYYY');
};

/**
 * Format date thành DD/MM/YYYY HH:mm
 */
export const formatDateTime = (date: string | Date): string => {
    return dayjs(date).format('DD/MM/YYYY HH:mm');
};

/**
 * Format date thành relative time (2 giờ trước, 3 ngày trước)
 */
export const formatRelativeTime = (date: string | Date): string => {
    // Bây giờ hàm .fromNow() đã hoạt động
    return dayjs(date).fromNow();
};

/**
 * Kiểm tra date có trong khoảng thời gian không
 */
export const isDateInRange = (
    date: string | Date,
    from?: string | Date,
    to?: string | Date
): boolean => {
    const dateObj = dayjs(date);
    
    // Lưu ý: isAfter/isBefore mặc định so sánh không bao gồm mốc (exclusive)
    if (from && to) {
        return dateObj.isAfter(from) && dateObj.isBefore(to);
    }
    if (from) {
        return dateObj.isAfter(from);
    }
    if (to) {
        return dateObj.isBefore(to);
    }
    return true;
};