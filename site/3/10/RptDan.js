var RptDan = {

    run: function (p) {

        p = p || {};

        RptDan.url = NUT.services[3].url;

        var domainObj = NUT.domains[1092] || {};
        var items = domainObj.items || [];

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

        //----------------------------------------------------
        // In từ bản ghi được chọn
        //----------------------------------------------------
        if (p.records && p.records.length) {

            var selectedRecord = p.records[0];
            var nkdanid = selectedRecord.nkdanid;

            if (!nkdanid) {
                return NUT.notify("⚠️ Bản ghi chưa có nkdanid!", "yellow");
            }

            NUT.ds.select({

                url: RptDan.url + "data/nkdan",
                where: [["nkdanid", "=", nkdanid]],
                orderby: "ngay"

            }, function (resHead) {

                if (!resHead.success || !resHead.result.length) {
                    return NUT.notify("⚠️ Không có dữ liệu!", "yellow");
                }

                var nk = resHead.result[0];

                NUT.ds.select({

                    url: RptDan.url + "data/ctnkdan_v",
                    where: [["nkdanid", "=", nkdanid]]

                }, function (resCT) {

                    if (!resCT.success) {
                        return NUT.notify("⚠️ Không lấy được dữ liệu chi tiết!", "yellow");
                    }

                    var win = window.open(
                        "site/" + n$.user.siteid + "/" + n$.app.appid + "/RptDan.html"
                    );

                    win.onload = function () {

                        var table = win.document.getElementById("tblData");

                        if (!table) return;

                        var firstRow = table.rows[0];

                        firstRow.cells[0].textContent =
                            "Ngày: " +
                            (nk.ngay ? new Date(nk.ngay).toLocaleDateString("vi-VN") : "");

                        firstRow.cells[1].textContent =
                            "Ca: " + (nk.ca || "");

                        firstRow.cells[2].textContent =
                            "Tổ trưởng: " + (nk.totruong || "");

                        firstRow.cells[3].textContent =
                            "Tổ dán: " + (nk.todan || "");

                        var stt = 1;

                        resCT.result.forEach(function (ct) {

                            var row = win.document.createElement("tr");

                            row.innerHTML = `
                                <td>${stt++}</td>
                                <td>${ct.sotem || ""}</td>
                                <td>${ct.mamau || ""}</td>
                                <td>${ct.quycach || ""}</td>
                                <td>${ct.mahang || ""}</td>
                                <td>${ct.maphoi || ""}</td>
                                <td>${ct.sotamdan || ""}</td>
                                <td>${ct.sldanmat1 || ""}</td>
                                <td>${ct.sldanmat2 || ""}</td>
                                <td>${ct.slphedun || ""}</td>
                                <td>${ct.klphedun || ""}</td>
                                <td>${ct.slphedanmat1 || ""}</td>
                                <td>${ct.klphedanmat1 || ""}</td>
                                <td>${ct.slphedanmat2 || ""}</td>
                                <td>${ct.klphedanmat2 || ""}</td>
                                <td>${ct.tongphe || ""}</td>
                                <td>${ct.klphe || ""}</td>
                                <td>${ct.kldandat || ""}</td>
                                <td>${ct.tonphoichuadan || ""}</td>
                            `;

                            table.appendChild(row);

                        });

                    };

                });

            });

        }

        //----------------------------------------------------
        // Popup
        //----------------------------------------------------
        else if (p.popup || (!p.records && typeof p.records === "undefined")) {

            NUT.w2popup.open({

                title: '📃 <i>Báo cáo tổ dán</i>',
                modal: true,
                width: 300,
                height: 250,

                body: `
                    <table style='margin:auto'>

                        <tr>
                            <td>Từ ngày*</td>
                            <td>
                                <input id='datTuNgay'
                                       type='date'
                                       value='${now}'/>
                            </td>
                        </tr>

                        <tr>
                            <td>Đến ngày*</td>
                            <td>
                                <input id='datDenNgay'
                                       type='date'
                                       value='${now}'/>
                            </td>
                        </tr>

                        <tr>
                            <td>Ca *</td>
                            <td>${cboCa.outerHTML}</td>
                        </tr>

                    </table>
                `,

                actions: {

                    "_Close": function () {
                        NUT.w2popup.close();
                    },

                    "_Ok": function () {

                        var cboCa = document.getElementById("cboCa");
                        var datTuNgay = document.getElementById("datTuNgay");
                        var datDenNgay = document.getElementById("datDenNgay");

                        var whereConditions = [
                            ["ngay", ">=", datTuNgay.value],
                            ["ngay", "<=", datDenNgay.value]
                        ];

                        if (cboCa.value !== "") {
                            whereConditions.push(["ca", "=", cboCa.value]);
                        }

                        NUT.ds.select({

                            url: RptDan.url + "data/nkdan",
                            where: whereConditions,
                            orderby: "ngay"

                        }, function (resHead) {

                            if (!resHead.success || !resHead.result.length) {
                                return NUT.notify("⚠️ Không có dữ liệu!", "yellow");
                            }

                            var ids = resHead.result.map(function (r) {
                                return r.nkdanid;
                            });

                            NUT.ds.select({

                                url: RptDan.url + "data/ctnkdan_v",
                                where: [["nkdanid", "in", ids]]

                            }, function (resCT) {

                                if (!resCT.success) {
                                    return NUT.notify("⚠️ Không lấy được dữ liệu chi tiết!", "yellow");
                                }

                                var detailsByID = {};

                                resCT.result.forEach(function (ct) {

                                    if (!detailsByID[ct.nkdanid]) {
                                        detailsByID[ct.nkdanid] = [];
                                    }

                                    detailsByID[ct.nkdanid].push(ct);

                                });

                                var win = window.open(
                                    "site/" + n$.user.siteid + "/" + n$.app.appid + "/RptDan.html"
                                );

                                win.onload = function () {

                                    var templateTable =
                                        win.document.getElementById("tblData");

                                    resHead.result.forEach(function (nk, index) {

                                        var table = templateTable.cloneNode(true);

                                        table.removeAttribute("id");

                                        var firstRow = table.rows[0];

                                        firstRow.cells[0].textContent =
                                            "Ngày: " +
                                            (nk.ngay ? new Date(nk.ngay).toLocaleDateString("vi-VN") : "");

                                        firstRow.cells[1].textContent =
                                            "Ca: " + (nk.ca || "");

                                        firstRow.cells[2].textContent =
                                            "Tổ trưởng: " + (nk.totruong || "");

                                        firstRow.cells[3].textContent =
                                            "Tổ dán: " + (nk.todan || "");

                                        var stt = 1;

                                        (detailsByID[nk.nkdanid] || [])
                                            .forEach(function (ct) {

                                                var row = win.document.createElement("tr");

                                                row.innerHTML = `
                                                    <td>${stt++}</td>
                                                    <td>${ct.sotem || ""}</td>
                                                    <td>${ct.mamau || ""}</td>
                                                    <td>${ct.quycach || ""}</td>
                                                    <td>${ct.mahang || ""}</td>
                                                    <td>${ct.maphoi || ""}</td>
                                                    <td>${ct.sotamdan || ""}</td>
                                                    <td>${ct.sldanmat1 || ""}</td>
                                                    <td>${ct.sldanmat2 || ""}</td>
                                                    <td>${ct.slphedun || ""}</td>
                                                    <td>${ct.klphedun || ""}</td>
                                                    <td>${ct.slphedanmat1 || ""}</td>
                                                    <td>${ct.klphedanmat1 || ""}</td>
                                                    <td>${ct.slphedanmat2 || ""}</td>
                                                    <td>${ct.klphedanmat2 || ""}</td>
                                                    <td>${ct.tongphe || ""}</td>
                                                    <td>${ct.klphe || ""}</td>
                                                    <td>${ct.kldandat || ""}</td>
                                                    <td>${ct.tonphoichuadan || ""}</td>
                                                `;

                                                table.appendChild(row);

                                            });

                                        win.document.body.appendChild(table);

                                        if (index < resHead.result.length - 1) {

                                            var pageBreak =
                                                win.document.createElement("div");

                                            pageBreak.style.pageBreakAfter = "always";

                                            win.document.body.appendChild(pageBreak);

                                        }

                                    });

                                    templateTable.remove();

                                };

                            });

                        });

                    }

                }

            });

        }

        else {

            NUT.notify("không có bản ghi nào được chọn", "yellow");

        }

    }

};