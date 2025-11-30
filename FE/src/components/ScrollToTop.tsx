import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Component này sẽ tự động cuộn trang lên đầu
 * mỗi khi người dùng chuyển trang (thay đổi route).
 */
function ScrollToTop() {
  // Lấy ra thông tin "pathname" (ví dụ: "/exams", "/login")
  const { pathname } = useLocation();

  // Sử dụng useEffect để thực thi một hành động
  // mỗi khi `pathname` thay đổi
  useEffect(() => {
    // Thực thi hành động: cuộn cửa sổ về vị trí (0, 0)
    window.scrollTo(0, 0);
  }, [pathname]); // Mảng dependency: Chỉ chạy lại effect khi pathname thay đổi

  // Component này không render ra bất kỳ HTML nào
  return null;
}

export default ScrollToTop;