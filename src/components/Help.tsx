/** How-to for the office staff, folded under the start screen. Keep it in sync with what Lookup/search actually do. */
export default function Help() {
  return (
    <details className="help">
      <summary>Hướng dẫn sử dụng</summary>
      <div>
        <h3>Tra mã</h3>
        <ul>
          <li><b>Mã style</b> (vd. CDT65, 28464): gõ một phần mã cũng được, kết quả hiện ngay khi gõ từ 2 ký tự.</li>
          <li><b>Số phiếu Sales Order</b> (vd. 3220082980): gõ từ <b>7 chữ số</b> trở lên mới tra trong bảng Cân đối. SO 322… tra bảng VB-OS-TL, SO 321… tra bảng CH-KS.</li>
          <li><b>Mã vật tư CM#</b> (vd. H-VB30373): gõ <b>đủ phần đầu có dấu gạch</b> (H-…). Gõ thiếu phần đầu (VB30373) sẽ không tra trong bảng Cân đối.</li>
          <li>Bấm phím <kbd>/</kbd> để nhảy vào ô tìm kiếm. Mã từ 3 ký tự trở lên có kết quả sẽ được lưu ở mục “Tra gần đây” (sau khi dừng gõ chừng 1–2 giây, và khi trang đã tải xong).</li>
        </ul>

        <h3>Đọc kết quả</h3>
        <ul>
          <li>Kết quả chia theo từng bảng. Bấm vào một dòng để xem đủ các cột. Bấm “Mở sheet ↗” để mở bảng gốc trên Google Sheets.</li>
          <li>Màu ở mép trái dòng: <span className="tag pass">xanh</span> đạt / đã duyệt / đủ, <span className="tag fail">đỏ</span> reject / không đạt / thiếu, <span className="tag wait">vàng</span> trạng thái khác (đang chờ, trễ…).</li>
          <li>Bảng Cân đối: dòng thiếu vật tư xếp lên đầu. Mở dòng thiếu sẽ thấy luôn “Hàng trên đường về” khớp theo Sales Order + CM#.</li>
          <li>Dùng các nút <b>Tất cả / Coach / Kate Spade / Travel / Golf / Cân đối</b> để lọc theo nhóm. Số bên cạnh là số dòng tìm thấy.</li>
          <li>Mỗi bảng hiện 30 dòng đầu, bấm “Xem thêm” để hiện tiếp.</li>
          <li>Muốn gửi kết quả cho người khác: copy đường link trên thanh địa chỉ, link đã chứa mã đang tra.</li>
        </ul>

        <h3>Dữ liệu và tải lại</h3>
        <ul>
          <li>Mở trang là tải toàn bộ các bảng. Lần đầu mất khoảng nửa phút đến một phút vì bảng Cân đối rất lớn. Những lần sau trang hiện ngay dữ liệu đã lưu, rồi tự cập nhật ở nền (“Đang cập nhật”).</li>
          <li>Góc trên bên phải ghi tổng số dòng và giờ cập nhật của bảng cũ nhất.</li>
          <li>Bấm <b>Tải lại</b> để lấy dữ liệu mới nhất từ Google Sheets, bỏ qua dữ liệu đã lưu.</li>
          <li>Nếu hiện dòng đỏ “Không tải được …”: bảng đó Google chặn tạm, quá 1 phút không tải xong, hoặc sheet không còn chia sẻ. Chờ một lúc rồi bấm Tải lại. Nếu vẫn lỗi, báo người quản lý sheet.</li>
        </ul>
      </div>
    </details>
  );
}
