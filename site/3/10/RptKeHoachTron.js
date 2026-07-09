var RptKeHoachTron = {
    run: function (p) {
        p = p || {};
        RptKeHoachTron.url = NUT.services[3].url;

        var masterUrls = [
            RptKeHoachTron.url + "data/kehoachtron",
            RptKeHoachTron.url + "data/kehoachtron_v",
            RptKeHoachTron.url + "data/khtron"
        ];

        var detailUrl = RptKeHoachTron.url + "data/chitietkhtron_view";

        var dateFieldCandidates = ["ngaytron", "ngaythuchientron", "ngaytao", "ngay"];
        var creatorFieldCandidates = ["nguoitao", "nguoi_tao", "createdby", "usercreate"];
        var formulaFieldCandidates = ["congthuc", "macongthuc", "tencongthuc", "cttron"];

        var now = new Date().toISOString().substring(0, 10);

        function safeText(v) {
            return v === null || v === undefined ? "" : String(v);
        }

        function formatDate(v) {
            if (!v) return "";
            var d = new Date(v);
            if (isNaN(d.getTime())) return safeText(v);
            return d.toLocaleDateString("vi-VN");
        }

        function pickValue(obj, candidates) {
            obj = obj || {};
            for (var i = 0; i < candidates.length; i++) {
                var k = candidates[i];
                if (obj[k] !== null && obj[k] !== undefined && String(obj[k]).trim() !== "") {
                    return obj[k];
                }
            }
            return "";
        }

        function getHeaderInfo(kh) {
            return {
                ngay: pickValue(kh, dateFieldCandidates),
                nguoitao: pickValue(kh, creatorFieldCandidates),
            };
        }

       function renderRows(table, rows) {
    var stt = 1;

    (rows || []).forEach(function (ct) {

        var row = table.ownerDocument.createElement("tr");

        row.innerHTML = `
            <td>${stt++}</td>

            <td>${ct.maytron ? 'Máy trộn ' + ct.maytron : ''}</td>

            <td>${safeText(ct.mamau)}</td>

            <td>${safeText(ct.macttron)}</td>

            <td>${safeText(ct.tenmau)}</td>

            <td>${safeText(ct.tenphugia)}</td>

            <td>${ct.maydun ? 'Máy đùn ' + ct.maydun : ''}</td>

            <td>${safeText(ct.mamau)}</td>

            <td>Chạy</td>

            <td>24</td>

            <td></td>

            <td>24</td>

            <td>${safeText(ct.dmmay)}</td>

            <td>${safeText(ct.klsudung)}</td>

            <td class="num">
                ${Number(ct.klmetron || 0).toLocaleString('en-US')}
            </td>

            <td>${safeText(ct.so_me)}</td>

            <td>${safeText(ct.so_me)}</td>

            <td>${safeText(ct.ghichu)}</td>
        `;

        table.appendChild(row);
    });
}

       function fillHeader(table, kh) {
                var info = getHeaderInfo(kh);
                var firstRow = table.rows[0];

                if (!firstRow || firstRow.cells.length < 2) return;

                firstRow.cells[0].innerHTML =
                    "📅 Ngày trộn: " + formatDate(info.ngay);

                firstRow.cells[1].innerHTML =
                    "👤 Người tạo: " + safeText(info.nguoitao);
            }

        function openReportWindow(onReady) {
            var win = window.open(
                "site/" + n$.user.siteid + "/" + n$.app.appid + "/RptKeHoachTron.html"
            );
            if (!win) {
                NUT.notify("Không mở được cửa sổ báo cáo!", "yellow");
                return null;
            }
            win.onload = function () {
                onReady(win);
            };
            return win;
        }

        function fetchDetailByIds(ids, callback) {
            NUT.ds.select({
                url: detailUrl,
                where: [["kehoachtronid", "in", ids]]
            }, function (resCT) {
                if (!resCT || !resCT.success) {
                    return callback({
                        success: false,
                        result: []
                    });
                }
                callback(resCT);
            });
        }

        function fetchMastersByRange(tuNgay, denNgay, callback) {
            var dateFieldIndex = 0;
            var urlIndex = 0;

            function tryNextUrl(fieldName) {
                if (urlIndex >= masterUrls.length) {
                    return tryNextDateField();
                }

                var url = masterUrls[urlIndex++];
                var where = [
                    [fieldName, ">=", tuNgay],
                    [fieldName, "<=", denNgay]
                ];

                NUT.ds.select({
                    url: url,
                    where: where,
                    orderby: fieldName + ", kehoachtronid"
                }, function (res) {
                    if (res && res.success && res.result && res.result.length) {
                        res.__usedDateField = fieldName;
                        res.__usedUrl = url;
                        return callback(res);
                    }
                    tryNextUrl(fieldName);
                });
            }

            function tryNextDateField() {
                if (dateFieldIndex >= dateFieldCandidates.length) {
                    return callback({ success: false, result: [] });
                }
                var fieldName = dateFieldCandidates[dateFieldIndex++];
                urlIndex = 0;
                tryNextUrl(fieldName);
            }

            tryNextDateField();
        }

        // =========================
        // IN 1 BẢN GHI
        // =========================
        if (p.records && p.records.length) {
            var kh = p.records[0];

            NUT.ds.select({
                url: detailUrl,
                where: [["kehoachtronid", "=", kh.kehoachtronid]]
            }, function (resCT) {
                if (!resCT || !resCT.success) {
                    return NUT.notify("Không lấy được dữ liệu chi tiết kế hoạch trộn!", "yellow");
                }

                openReportWindow(function (win) {
                    var table = win.document.getElementById("tblData");
                    if (!table) return;

                    fillHeader(table, kh);
                    renderRows(table, resCT.result || []);
                });
            });

            return;
        }

        // =========================
        // POPUP LỌC NGÀY
        // =========================
        NUT.w2popup.open({
            title: "📃 <i>Báo cáo kế hoạch trộn</i>",
            modal: true,
            width: 300,
            height: 220,
            body: `
                <table style="margin:auto">
                    <tr>
                        <td>Từ ngày*</td>
                        <td><input id="datTuNgay" type="date" value="${now}"/></td>
                    </tr>
                    <tr>
                        <td>Đến ngày*</td>
                        <td><input id="datDenNgay" type="date" value="${now}"/></td>
                    </tr>
                </table>
            `,
            actions: {
                "_Close": function () {
                    NUT.w2popup.close();
                },
                "_Ok": function () {
                    var tuNgay = document.getElementById("datTuNgay").value;
                    var denNgay = document.getElementById("datDenNgay").value;

                    if (!tuNgay || !denNgay) {
                        return NUT.notify("⚠️ Chọn từ ngày và đến ngày!", "yellow");
                    }

                    fetchMastersByRange(tuNgay, denNgay, function (resKH) {
                        if (!resKH || !resKH.success || !resKH.result || !resKH.result.length) {
                            return NUT.notify("⚠️ Không có dữ liệu kế hoạch trộn!", "yellow");
                        }

                        var ids = resKH.result.map(function (x) {
                            return x.kehoachtronid;
                        });

                        fetchDetailByIds(ids, function (resCT) {

                            var detailsByKH = {};

                            (resCT.result || []).forEach(function (r) {
                                if (!detailsByKH[r.kehoachtronid]) {
                                    detailsByKH[r.kehoachtronid] = [];
                                }
                                detailsByKH[r.kehoachtronid].push(r);
                            });

                            openReportWindow(function (win) {

                                var template = win.document.getElementById("tblData");

                                if (!template) return;

                                resKH.result.forEach(function (kh, index) {

                                    var table = template.cloneNode(true);

                                    table.removeAttribute("id");

                                    fillHeader(table, kh);

                                    renderRows(
                                        table,
                                        detailsByKH[kh.kehoachtronid] || []
                                    );

                                    win.document.body.appendChild(table);

                                    if (index < resKH.result.length - 1) {

                                        var br = win.document.createElement("div");

                                        br.style.pageBreakAfter = "always";

                                        win.document.body.appendChild(br);
                                    }
                                });

                                template.remove();
                            });
                        });
                    });
                }
            }
        });
    }
};