var RptTron = {
    run: function (p) {

        p = p || {};

        RptTron.url = NUT.services[3].url;

        var domainObj = NUT.domains[1092] || {};
        var items = domainObj.items || [];

        // =========================
        // COMBO CA
        // =========================

        var cboCa = document.createElement("select");

        cboCa.id = "cboCa";
        cboCa.className = "w2ui-input";
        cboCa.style.width = "230px";

        var optAll = document.createElement("option");

        optAll.value = "";
        optAll.innerHTML = "Chọn ca";

        cboCa.add(optAll);

        items
            .filter(item => item.text && item.text.trim() !== "")
            .sort((a, b) => a.id - b.id)
            .forEach(function (item) {

                var opt = document.createElement("option");

                opt.value = item.text || "";
                opt.innerHTML = item.text || "";

                cboCa.add(opt);

            });

        var now = (new Date()).toISOString().substring(0, 10);

        // =========================
        // BUILD TABLE
        // =========================

        function buildTable(win, table, nk, details) {

            // HEADER

            var row1 = table.rows[0];

            row1.cells[0].innerHTML =
                "NGÀY TRỘN: " +
                (
                    nk.ngaytron
                        ? new Date(nk.ngaytron)
                            .toLocaleDateString("vi-VN")
                        : ""
                );

            row1.cells[1].innerHTML =
                "CA TRỘN: " +
                (nk.catron || "");

            row1.cells[2].innerHTML =
                "MÁY TRỘN: " +
                (nk.mamay || "");

            var row2 = table.rows[1];

            row2.cells[0].innerHTML =
                "NGƯỜI TRỘN: " +
                (nk.nguoitron || "");

            row2.cells[1].innerHTML =
                "KẾ HOẠCH TRỘN: " +
                (nk.kehoachtronid || "");

            row2.cells[2].innerHTML =
                "GHI CHÚ: " +
                (nk.ghichu || "");

            // DETAIL

            let stt = 1;

            (details || []).forEach(function (ct) {

                var row = win.document.createElement("tr");

                row.innerHTML = `
                    <td>${stt++}</td>

                    <td class="text-left" style="text-align:center">
                ${  
                    ct.phanloainl === "da" ? "Đá" :
                    ct.phanloainl === "nhua" ? "Nhựa" :
                    ct.phanloainl === "phe" ? "Phế" :
                    ct.phanloainl === "mau" ? "Màu" :
                    ct.phanloainl === "pg" ? "Phụ gia" :
                    ct.phanloainl
                }
            </td>

                    <td style="text-align:center">
                        ${ct.soluongbao || ""}
                    </td>

                    <td colspan="2" class="text-left" style="text-align:center">
                        ${
                            ct.khoiluong || ""
                        }
                    </td>

                    <td style="text-align:center">
                        ${ct.so_me || ""}
                    </td>

                    <td colspan="2" class="text-left" style="text-align:center">
                        ${ct.ghichu || ""}
                    </td>
                `;

                table.appendChild(row);

            });

        }

  

        if (p.records && p.records.length) {

            var selectedRecord = p.records[0];

            NUT.ds.select({

                url: RptTron.url + "data/nktron",

                where: [
                    ["nhatkytronid", "=", selectedRecord.nhatkytronid]
                ]

            }, function (resNK) {

                if (!resNK.success || !resNK.result.length) {

                    return NUT.notify(
                        "⚠️ Không có dữ liệu nhật ký trộn!",
                        "yellow"
                    );

                }

                var nk = resNK.result[0];

                NUT.ds.select({

                    url: RptTron.url + "data/ctnktron",

                    where: [
                        ["nhatkytronid", "=", nk.nhatkytronid]
                    ]

                }, function (resCT) {

                    if (!resCT.success) {

                        return NUT.notify(
                            "⚠️ Không lấy được dữ liệu chi tiết!",
                            "yellow"
                        );

                    }

                    var win = window.open(
                        "site/" +
                        n$.user.siteid +
                        "/" +
                        n$.app.appid +
                        "/RptTron.html"
                    );

                    win.onload = function () {

                        var table =
                            win.document.getElementById("tblData");

                        if (!table) return;

                        buildTable(
                            win,
                            table,
                            nk,
                            resCT.result
                        );

                    };

                });

            });

        }
        
        else if (
            p.popup ||
            (!p.records && typeof p.records === "undefined")
        ) {

            NUT.w2popup.open({

                title: "📃 <i>Báo cáo trộn</i>",

                modal: true,

                width: 320,

                height: 250,

                body: `
                    <table style="margin:auto">

                        <tr>
                            <td>Từ ngày*</td>

                            <td>
                                <input
                                    id="datTuNgay"
                                    type="date"
                                    value="${now}"
                                />
                            </td>
                        </tr>

                        <tr>
                            <td>Đến ngày*</td>

                            <td>
                                <input
                                    id="datDenNgay"
                                    type="date"
                                    value="${now}"
                                />
                            </td>
                        </tr>

                        <tr>
                            <td>Ca*</td>

                            <td>
                                ${cboCa.outerHTML}
                            </td>
                        </tr>

                    </table>
                `,

                actions: {

                    "_Close": function () {

                        NUT.w2popup.close();

                    },

                    "_Ok": function () {

                        var cboCa =
                            document.getElementById("cboCa");

                        var datTuNgay =
                            document.getElementById("datTuNgay");

                        var datDenNgay =
                            document.getElementById("datDenNgay");

                        if (
                            !datTuNgay.value ||
                            !datDenNgay.value
                        ) {

                            return NUT.notify(
                                "⚠️ Chọn từ ngày và đến ngày!",
                                "yellow"
                            );

                        }

                        var whereConditions = [

                            [
                                "ngaytron",
                                ">=",
                                datTuNgay.value
                            ],

                            [
                                "ngaytron",
                                "<=",
                                datDenNgay.value
                            ]

                        ];

                        if (cboCa.value !== "") {

                            whereConditions.push([
                                "catron",
                                "=",
                                cboCa.value
                            ]);

                        }

                        NUT.ds.select({

                            url: RptTron.url + "data/nktron",

                            where: whereConditions,

                            orderby: "ngaytron, catron"

                        }, function (resNK) {

                            if (
                                !resNK.success ||
                                !resNK.result.length
                            ) {

                                return NUT.notify(
                                    "⚠️ Không có dữ liệu nhật ký trộn!",
                                    "yellow"
                                );

                            }

                            var ids =
                                resNK.result.map(
                                    r => r.nhatkytronid
                                );

                            NUT.ds.select({

                                url: RptTron.url + "data/ctnktron",

                                where: [
                                    [
                                        "nhatkytronid",
                                        "in",
                                        ids
                                    ]
                                ]

                            }, function (resCT) {

                                if (!resCT.success) {

                                    return NUT.notify(
                                        "⚠️ Không lấy được dữ liệu chi tiết!",
                                        "yellow"
                                    );

                                }

                                var detailsByNK = {};

                                resCT.result.forEach(function (ct) {

                                    if (
                                        !detailsByNK[ct.nhatkytronid]
                                    ) {

                                        detailsByNK[ct.nhatkytronid] = [];

                                    }

                                    detailsByNK[ct.nhatkytronid]
                                        .push(ct);

                                });

                                var win = window.open(
                                    "site/" +
                                    n$.user.siteid +
                                    "/" +
                                    n$.app.appid +
                                    "/RptTron.html"
                                );

                                win.onload = function () {

                                    var templateTable =
                                        win.document
                                            .getElementById("tblData");

                                    if (!templateTable) return;

                                    resNK.result.forEach(
                                        function (nk, index) {

                                            var table =
                                                templateTable
                                                    .cloneNode(true);

                                            table.removeAttribute("id");

                                            buildTable(
                                                win,
                                                table,
                                                nk,
                                                detailsByNK[
                                                    nk.nhatkytronid
                                                ] || []
                                            );

                                            win.document.body
                                                .appendChild(table);

                                            if (
                                                index <
                                                resNK.result.length - 1
                                            ) {

                                                var pageBreak =
                                                    win.document
                                                        .createElement("div");

                                                pageBreak.style.pageBreakAfter =
                                                    "always";

                                                win.document.body
                                                    .appendChild(pageBreak);

                                            }

                                        }
                                    );

                                    templateTable.remove();

                                };

                            });

                        });

                    }

                }

            });

        }

        // =========================
        // KHÔNG CÓ RECORD
        // =========================

        else {

            NUT.notify(
                "⚠️ Không có bản ghi nào được chọn!",
                "yellow"
            );

        }

    }
};