var RptTinhTrangDonHang = {
    run: function (p) {
        p = p || {};
        RptTinhTrangDonHang.url = NUT.services[3].url;

        // View tổng hợp: mỗi dòng = 1 lần đóng gói (theo ngày/ca) của 1 masp trong 1 đơn hàng
        // (join theo cả sochungtu + masp để không bị trộn lẫn sản lượng giữa các đơn hàng dùng chung mã sản phẩm)
        RptTinhTrangDonHang.dataUrl = RptTinhTrangDonHang.url + "data/tinhtrangdonhang_v";

        var now = (new Date()).toISOString().substring(0, 10);

        var formatDate = function (d) {
            return d ? new Date(d).toLocaleDateString('vi-VN') : "";
        };

        var addOneDayStr = function (dateStr) {
            var parts = String(dateStr).split("-");
            var d = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])));
            d.setUTCDate(d.getUTCDate() + 1);
            var y = d.getUTCFullYear();
            var m = String(d.getUTCMonth() + 1).padStart(2, "0");
            var dd = String(d.getUTCDate()).padStart(2, "0");
            return y + "-" + m + "-" + dd;
        };

        if (!(p.popup || (!p.records && typeof p.records === 'undefined'))) {
            return NUT.notify("không có bản ghi nào được chọn!", "yellow");
        }

        // Lấy danh sách đơn hàng để đổ vào dropdown lọc (dedupe theo donhangid) trước khi mở popup
        NUT.ds.select({
            url: RptTinhTrangDonHang.dataUrl
        }, function (resDs) {
            var dsDonHang = [];
            if (resDs.success && resDs.result.length) {
                var seen = {};
                resDs.result.forEach(function (r) {
                    if (r.donhangid == null || seen[r.donhangid]) return;
                    seen[r.donhangid] = true;
                    dsDonHang.push(r);
                });
            }

            var cboDonHang = document.createElement("select");
            cboDonHang.id = "cboDonHangTT";
            cboDonHang.className = 'w2ui-input';
            cboDonHang.style.width = "230px";
            var optAll = document.createElement("option");
            optAll.value = "";
            optAll.innerHTML = "Tất cả đơn hàng";
            cboDonHang.add(optAll);
            dsDonHang.forEach(function (d) {
                var opt = document.createElement("option");
                opt.value = d.donhangid;
                opt.innerHTML = (d.sochungtu || ("Đơn #" + d.donhangid)) + " - " + (d.tenkhachhang || "Chưa rõ khách hàng");
                cboDonHang.add(opt);
            });

            NUT.w2popup.open({
                title: '📦 <i>Báo cáo tình trạng đơn hàng</i>',
                modal: true,
                width: 340,
                height: 280,
                body: `
                    <table style='margin:auto'>
                        <tr>
                            <td>Từ ngày*</td>
                            <td><input id='datTuNgayTT' type='date' value='${now}'/></td>
                        </tr>
                        <tr>
                            <td>Đến ngày*</td>
                            <td><input id='datDenNgayTT' type='date' value='${now}'/></td>
                        </tr>
                        <tr>
                            <td>Đơn hàng</td>
                            <td colspan='3'>` + cboDonHang.outerHTML + `</td>
                        </tr>
                    </table>
                `,
                actions: {
                    "_Close": function () {
                        NUT.w2popup.close();
                    },
                    "_Ok": function () {
                        var cboDonHangEl = document.getElementById("cboDonHangTT");
                        var datTuNgay = document.getElementById("datTuNgayTT");
                        var datDenNgay = document.getElementById("datDenNgayTT");

                        if (!datTuNgay.value || !datDenNgay.value) {
                            return NUT.notify("⚠️ Chọn từ ngày và đến ngày!", "yellow");
                        }

                        var whereConditions = [
                            ["ngay", ">=", datTuNgay.value + "T00:00:00"],
                            ["ngay", "<", addOneDayStr(datDenNgay.value) + "T00:00:00"]
                        ];
                        if (cboDonHangEl.value !== "") {
                            whereConditions.push(["donhangid", "=", cboDonHangEl.value]);
                        }

                        console.log("RptTinhTrangDonHang whereConditions:", whereConditions);

                        NUT.ds.select({
                            url: RptTinhTrangDonHang.dataUrl,
                            where: whereConditions,
                            orderby: "donhangid, ngay, ca",
                            limit: 100000,
                            top: 100000,
                            pagesize: 100000
                        }, function (res) {
                            if (!res.success || !res.result.length) {
                                return NUT.notify("⚠️ Không có dữ liệu trong khoảng thời gian / đơn hàng đã chọn!", "yellow");
                            }

                            console.log("RptTinhTrangDonHang số dòng nhận được:", res.result.length);

                            var win = window.open("site/" + n$.user.siteid + "/" + n$.app.appid + "/RptTinhTrangDonHang.html");
                            win.onload = function () {
                                var groupsContainer = win.document.getElementById("groupsContainer");
                                var orderTemplate = win.document.getElementById("orderTemplate");
                                if (!groupsContainer || !orderTemplate) return;

                                // Gom dữ liệu theo từng đơn hàng
                                var groups = [];
                                var groupMap = {};
                                res.result.forEach(function (r) {
                                    var key = r.donhangid;
                                    if (!groupMap[key]) {
                                        groupMap[key] = {
                                            donhangid: r.donhangid,
                                            sochungtu: r.sochungtu,
                                            tenkhachhang: r.tenkhachhang,
                                            rows: [],
                                            ctMap: {} // dùng để tính tổng SL đặt / còn thiếu không bị trùng lặp theo ctdonhangid
                                        };
                                        groups.push(groupMap[key]);
                                    }
                                    groupMap[key].rows.push(r);
                                    if (r.ctdonhangid != null && !(r.ctdonhangid in groupMap[key].ctMap)) {
                                        groupMap[key].ctMap[r.ctdonhangid] = Number(r.soluongdat || 0);
                                    }
                                });

                                groups.forEach(function (group) {
                                    var block = orderTemplate.cloneNode(true);
                                    block.removeAttribute("id");
                                    block.style.display = "";

                                    block.querySelector(".orderLabel").innerText =
                                        (group.sochungtu || ("Đơn #" + group.donhangid)) +
                                        (group.tenkhachhang ? " - " + group.tenkhachhang : "");

                                    var tbody = block.querySelector("tbody");
                                    tbody.innerHTML = "";

                                    var tongDongDat = 0;
                                    var tongPhe = 0;
                                    var stt = 1;

                                    group.rows.forEach(function (r) {
                                        var sldongdat = Number(r.sldongdat || 0);
                                        var slphedg = Number(r.slphedg || 0);
                                        tongDongDat += sldongdat;
                                        tongPhe += slphedg;

                                        var row = win.document.createElement("tr");
                                        row.innerHTML = `
                                            <td>${stt++}</td>
                                            <td>${formatDate(r.ngay)}</td>
                                            <td>${r.ca || ""}</td>
                                            <td>${r.totruong || ""}</td>
                                            <td>${r.masp || ""}</td>
                                            <td>${r.mamau || ""}</td>
                                            <td>${r.quycach || ""}</td>
                                            <td>${sldongdat.toLocaleString('vi-VN')}</td>
                                            <td>${slphedg.toLocaleString('vi-VN')}</td>
                                        `;
                                        tbody.appendChild(row);
                                    });

                                    var tongSoLuongDat = Object.keys(group.ctMap).reduce(
                                        (a, k) => a + group.ctMap[k], 0
                                    );
                                    var conThieu = Math.max(tongSoLuongDat - tongDongDat, 0);
                                    var tyLe = tongSoLuongDat === 0
                                        ? 0
                                        : Math.round(tongDongDat * 1000 / tongSoLuongDat) / 10;

                                    var elSumDat = block.querySelector(".sumDat");
                                    var elSumDongDat = block.querySelector(".sumDongDat");
                                    var elSumPhe = block.querySelector(".sumPhe");
                                    var elSumConThieu = block.querySelector(".sumConThieu");
                                    var elSumTyLe = block.querySelector(".sumTyLe");
                                    if (elSumDat) elSumDat.innerText = tongSoLuongDat.toLocaleString('vi-VN');
                                    if (elSumDongDat) elSumDongDat.innerText = tongDongDat.toLocaleString('vi-VN');
                                    if (elSumPhe) elSumPhe.innerText = tongPhe.toLocaleString('vi-VN');
                                    if (elSumConThieu) elSumConThieu.innerText = conThieu.toLocaleString('vi-VN');
                                    if (elSumTyLe) elSumTyLe.innerText = tyLe.toLocaleString('vi-VN') + "%";

                                    var tongDongDatCell = block.querySelector(".tongdongdat");
                                    var tongPheCell = block.querySelector(".tongphe");
                                    if (tongDongDatCell) tongDongDatCell.innerText = tongDongDat.toLocaleString('vi-VN');
                                    if (tongPheCell) tongPheCell.innerText = tongPhe.toLocaleString('vi-VN');

                                    groupsContainer.appendChild(block);
                                });

                                orderTemplate.remove();
                            };
                        });
                    }
                }
            });
        });
    }
};
