var RptXuatKho = {
    run: function () {
        var url = NUT.services[3].url;
        var now = (new Date()).toISOString().substring(0, 10);
        NUT.w2popup.open({
            title: '📃 <i>Xuất số liệu đóng gói đạt</i>',
            modal: true,
            width: 320,
            height: 240,
            body: `
    <table style='margin:auto'>
        <tr>
            <td>Từ ngày*</td>
            <td colspan='3'>
                <input type="date" id="txtTuNgay" value="${now}" />
            </td>
        </tr>

        <tr>
            <td>Đến ngày*</td>
            <td colspan='3'>
                <input type="date" id="txtDenNgay" value="${now}" />
            </td>
        </tr>

        <tr>
            <td>Mã kho</td>
            <td colspan='3'>
                <input type="text" id="txtMaKho" value="TP-X1" />
            </td>
        </tr>

        <tr>
            <td>Người giao</td>
            <td colspan='3'>
                <input type="text" id="txtNguoiGiao" />
            </td>
        </tr>

        
    </table>
`,
            actions: {

                "_Close": function () {
                    NUT.w2popup.close();
                },

                "_Ok": function () {
                    var txtTuNgay = document.getElementById("txtTuNgay");
                    var txtDenNgay = document.getElementById("txtDenNgay");
                    var txtMaKho = document.getElementById("txtMaKho");
                    var txtNguoiGiao = document.getElementById("txtNguoiGiao");

                    if (!(txtTuNgay.value && txtDenNgay.value))
                        return NUT.notify("⚠️ Hãy chọn đầy đủ thông tin", "yellow");
                    if (!txtNguoiGiao.value.trim())
                        return NUT.notify("⚠️ Vui lòng nhập người giao", "yellow");
                    if (!txtMaKho.value.trim())
    return NUT.notify("⚠️ Vui lòng nhập mã kho", "yellow");

const maKho = txtMaKho.value.trim();
                    const file = "RptXuatKho.html";
                    NUT.ds.select({
                        url: url + "data/xuat_kho",
                        where: [
                            ["ngay_hach_toan", ">=", txtTuNgay.value],
                            ["ngay_hach_toan", "<=", txtDenNgay.value]
                        ]
                    }, function (res) {

                        if (!res.success || !res.result.length)
                            return NUT.notify("⚠️ Không có dữ liệu!", "yellow");

                        var win = window.open("site/" + n$.user.siteid + "/" + n$.app.appid + "/" + file);
                        win.onload = function () {

                            const tbody = win.document.getElementById("tbody");
                            tbody.innerHTML = "";

                            res.result.forEach((i, index) => {
                                console.log(i);
                                const tr = win.document.createElement("tr");

                                const ngayHachToan = i.ngay_hach_toan
                                    ? i.ngay_hach_toan.split('T')[0]
                                    : '';

                                const d = new Date(ngayHachToan);

                                const yy = d.getFullYear().toString().slice(-2);
                                const mm = String(d.getMonth() + 1).padStart(2, '0');

                                const soThuTu = String(index + 1).padStart(4, '0');

                                console.log(i);
                            console.log(i.ten_hang);

                                                tr.innerHTML = `
                                    <!-- Loại nhập kho -->
                                    <td>
                                        <input type="text" value="Nhập kho thành phẩm sản xuất">
                                    </td>

                                    <!-- Ngày hạch toán -->
                                    <td>
                                        <input type="date" value="${ngayHachToan}">
                                    </td>

                                    <!-- Ngày chứng từ -->
                                    <td>
                                        <input type="date" value="${ngayHachToan}">
                                    </td>

                                    <!-- Số chứng từ -->
                                    <td>
                                        <input type="text" value="">
                                    </td>

                                    <!-- Mã đối tượng -->
                                    <td>
                                        <input type="text" value="${i.ma_doi_tuong || ''}">
                                    </td>

                                    <!-- Tên đối tượng -->
                                    <td>
                                        <input type="text" value="${i.ten_doi_tuong || ''}">
                                    </td>

                                    <!-- Địa chỉ -->
                                    <td>
                                        <input type="text" value="${i.dia_chi || ''}">
                                    </td>

                                    <!-- Người giao -->
                                    <td>
                                        <input type="text" value="${txtNguoiGiao.value || ''}">
                                    </td>

                                    <!-- Diễn giải -->
                                    <td>
                                        <input type="text" value="Nhập kho thành phẩm sản xuất">
                                    </td>

                                    <!-- Mã NVBH -->
                                    <td>
                                        <input type="text" value="${i.ma_nv_ban_hang || ''}">
                                    </td>

                                    <!-- Mã hàng -->
                                    <td>
                                        <input type="text" value="${i.ma_hang || ''}">
                                    </td>

                                    <!-- Tên hàng -->
                                    <td>
                                        <input type="text" value="${i.ten_hang || ''}">
                                    </td>

                                    <!-- Là dòng ghi chú -->
                                    <td></td>

                                    <!-- Hàng khuyến mại -->
                                    <td></td>

                                <!-- Mã kho -->
                                    <td>
                                        <input type="text" value="${maKho}">
                                    </td>

                                    <!-- TK Nợ -->
                                    <td>
                                        <input type="text" value="1551">
                                    </td>

                                    <!-- TK Có -->
                                    <td>
                                        <input type="text" value="154">
                                    </td>

                                    <!-- ĐVT -->
                                    <td>
                                        <input type="text" value="${i.dvt || ''}">
                                    </td>

                                    <!-- Số lượng -->
                                    <td>
                                        <input type="number" value="${i.so_luong || 0}">
                                    </td>

                                    <!-- Đơn giá -->
                                    <td>
                                        <input type="number" value="${i.don_gia || 0}">
                                    </td>

                                    <!-- Thành tiền -->
                                    <td>
                                        <input type="number" value="${i.thanh_tien || 0}">
                                    </td>

                                    <!-- Số LSX -->
                                    <td>
                                        <input type="text" value="${i.so_lenh_sx || ''}">
                                    </td>

                                    <!-- Mã ĐT THCP -->
                                    <td>
                                        <input type="text" value="${i.ma_dt_thcp || ''}">
                                    </td>
                                `;
                                tbody.appendChild(tr);
                            });
                        };
                    });

                }
            }

        });

    }
}