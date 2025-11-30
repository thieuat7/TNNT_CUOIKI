# quiz/views.py
from rest_framework.views import APIView
from rest_framework.response import Response

# Import các model chữ thường
from quiz.models.models import Monhoc, Dethi, Chitietdethi, Cauhoi

# Import các serializer (chúng ta sẽ tạo file này ở Bước 2)
from quiz.api.serializers import MonHocSerializer, CauHoiSerializer

# API 1: Lấy danh sách tất cả Môn học
class DanhSachMonHocView(APIView):
    def get(self, request):
        mon_hoc_list = Monhoc.objects.all()
        serializer = MonHocSerializer(mon_hoc_list, many=True)
        return Response(serializer.data)

# API 2: Lấy các câu hỏi của 1 Đề thi cụ thể
class ChiTietDeThiView(APIView):
    def get(self, request, id_de): # Nhận id_de từ URL
        try:
            # 1. Lấy đề thi
            de_thi_obj = Dethi.objects.get(pk=id_de)
            
            # 2. Lấy danh sách các chi tiết đề thi (liên kết)
            chi_tiet_entries = Chitietdethi.objects.filter(id_de=de_thi_obj)

            # 3. Lấy ra ID của tất cả câu hỏi thuộc đề thi đó
            cau_hoi_ids = chi_tiet_entries.values_list('id_cauhoi', flat=True)
            
            # 4. Truy vấn tất cả các câu hỏi có ID tương ứng
            cau_hoi_list = Cauhoi.objects.filter(id_cauhoi__in=cau_hoi_ids)
            
            # 5. Serialize dữ liệu câu hỏi để trả về JSON
            serializer = CauHoiSerializer(cau_hoi_list, many=True)
            return Response(serializer.data)

        except Dethi.DoesNotExist:
            return Response({"error": "Đề thi không tồn tại"}, status=404)