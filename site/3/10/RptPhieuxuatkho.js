var RptPhieuxuatkho = {
    run: function (p) {

        p = p || {};

        var url = NUT.services[3].url;
        var now = (new Date()).toISOString().substring(0, 10);

        // Chỉ cho in khi chọn 1 kế hoạch
        if (p.records && p.records.length) {

            var selectedRecord = p.records[0];
            var kehoachtronid = selectedRecord.kehoachtronid;

            NUT.w2popup.open({
                title: '📃 <i>Phiếu yêu cầu xuất kho</i>',
                modal: true,
                width: 460,
                height: 380,

                body: `
                    <div style="padding:10px">
                        <table style="margin:auto;width:100%;border-collapse:collapse">

                         <tr>
                            <td style="padding:6px 4px;width:38%">
                                Người lập phiếu*
                            </td>
                            <td style="padding:6px 4px">
                                <input type="text"
                                    id="txtNguoiLap"
                                    value="Trưởng phòng kế hoạch"
                                    style="width:100%" />
                            </td>
                         </tr>

                            <tr>
                                <td style="padding:6px 4px">
                                    Khu trộn*
                                </td>
                                <td style="padding:6px 4px">
                                    <select id="selBon" style="width:100%">
                                        <option value="ECO">ECO</option>
                                        <option value="FOAM">FOAM</option>
                                    </select>
                                </td>
                            </tr>

                            <tr>
                                <td style="padding:6px 4px">
                                    Mã số*
                                </td>
                                <td style="padding:6px 4px">
                                    <input type="text"
                                           id="txtMaSo"
                                           placeholder="VD: KH-02"
                                           style="width:100%" />
                                </td>
                            </tr>

                            <tr>
                                <td style="padding:6px 4px">
                                    Lần sửa đổi
                                </td>
                                <td style="padding:6px 4px">
                                    <input type="text"
                                           id="txtLanSuaDoi"
                                           placeholder="VD: 01"
                                           style="width:100%" />
                                </td>
                            </tr>

                            <tr>
                                <td style="padding:6px 4px">
                                    Ngày lập phiếu*
                                </td>
                                <td style="padding:6px 4px">
                                    <input type="date"
                                           id="txtNgay"
                                           value="${now}"
                                           style="width:100%" />
                                </td>
                            </tr>

                        </table>
                    </div>
                `,

                actions: {

                    "Đóng": function () {
                        NUT.w2popup.close();
                    },

                    "Tạo phiếu": function () {

                        var nguoiLap =
                            document.getElementById("txtNguoiLap").value.trim()
                            || "Trưởng phòng kế hoạch";
                        var bon =
                            document.getElementById("selBon").value;

                        var maSo =
                            document.getElementById("txtMaSo").value.trim();

                        var lanSuaDoi =
                            document.getElementById("txtLanSuaDoi").value.trim();

                        var ngay =
                            document.getElementById("txtNgay").value;

                        var tongSLYeuCau = 0;
                        var tongSLTheoBao = 0;
                        if (!nguoiLap) {
                            NUT.notify("⚠️ Vui lòng nhập người lập phiếu", "yellow");
                            return;
                        }

                        if (!maSo) {
                            NUT.notify("⚠️ Vui lòng nhập mã số", "yellow");
                            return;
                        }

                        if (!ngay) {
                            NUT.notify("⚠️ Vui lòng chọn ngày", "yellow");
                            return;
                        }

                        lanSuaDoi = lanSuaDoi.padStart(2, "0");

                        // Lấy dữ liệu theo kế hoạch đã chọn
                        NUT.ds.select({

                            url: url + "data/phieu_xuat_kho",

                            where: [
                            ["kehoachtronid", "=", kehoachtronid]                    
                               ]

                        }, function (res) {

                            if (!res.success || !res.result.length) {
                                NUT.notify("⚠️ Không có dữ liệu!", "yellow");
                                return;
                            }

                            var win = window.open(
                                "site/" +
                                n$.user.siteid +
                                "/" +
                                n$.app.appid +
                                "/RptPhieuxuatkho.html"
                            );

                            if (!win) {
                                NUT.notify("❌ Trình duyệt đang chặn popup", "red");
                                return;
                            }

                            win.onload = function () {

                                var d = new Date(ngay);

                                var dateStr =
                                    "Ngày " +
                                    String(d.getDate()).padStart(2, "0") +
                                    " tháng " +
                                    String(d.getMonth() + 1).padStart(2, "0") +
                                    " năm " +
                                    d.getFullYear();

                                win.document.getElementById("hdBP").textContent =
                                    "BP: TRỘN_" + bon;

                                win.document.getElementById("hdNgay").textContent =
                                    dateStr;

                                win.document.getElementById("hdNguoiLap").innerHTML =
                                    "<b>Người lập phiếu:</b> " + nguoiLap;

                                win.document.getElementById("hdNguoiLapSign").textContent =
                                    nguoiLap;

                                win.document.getElementById("hdMaSo").textContent =
                                    maSo;

                                win.document.getElementById("hdLanSuaDoi").textContent =
                                     lanSuaDoi || "-";


                                
                                var tbody =
                                    win.document.querySelector("#tblData tbody");

                                tbody.innerHTML = "";

                                var tongSLYeuCau = 0;
                                var tongSLTheoBao = 0;

                                res.result.forEach(function (item, index) {

                                    var slYeuCau =
                                        Number(item.sanluongyeucau || 0);

                                    var slTheoBao =
                                        Number(item.SLtheobao || 0);

                                    tongSLYeuCau += slYeuCau;
                                    tongSLTheoBao += slTheoBao;

                                    var tr =
                                        win.document.createElement("tr");

                                    tr.innerHTML = `
                                        <td class="center">${index + 1}</td>
                                        <td class="center">${item.mahang || ""}</td>
                                        <td class="center">${item.tenhang || ""}</td>
                                        <td class="center">${item.dvt || ""}</td>

                                        <td class="center">
                                            ${slYeuCau.toLocaleString("vi-VN")}
                                        </td>

                                        <td class="center">
                                            ${slTheoBao.toLocaleString("vi-VN")}
                                        </td>

                                        <td></td>

                                        <td>
                                            ${item.ghichu || ""}
                                        </td>
                                    `;

                                    tbody.appendChild(tr);
                                });


                                var trTong =
                                    win.document.createElement("tr");

                                trTong.innerHTML = `
                                    <td colspan="4"
                                        style="
                                            text-align:center;
                                            font-weight:bold;
                                            background:#d9e2f3;
                                        ">
                                        TỔNG KHỐI LƯỢNG
                                    </td>

                                    <td
                                        class="center"
                                        style="
                                            font-weight:bold;
                                            background:#d9e2f3;
                                        ">
                                        ${tongSLYeuCau.toLocaleString("vi-VN")}
                                    </td>

                                    <td
                                        class="center"
                                        style="
                                            font-weight:bold;
                                            background:#d9e2f3;
                                        ">
                                        ${tongSLTheoBao.toLocaleString("vi-VN")}
                                    </td>

                                    <td style="background:#d9e2f3;"></td>

                                    <td style="background:#d9e2f3;"></td>
                                `;

                                tbody.appendChild(trTong);

                                NUT.w2popup.close();
                            };
                        });
                    }
                }
            });
        }
        else {

            NUT.notify(
                "⚠️ Vui lòng chọn một kế hoạch bồn trộn!",
                "yellow"
            );
        }
    }
};