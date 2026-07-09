var RptdunFoam = {
    run: function (p) {

        p = p || {};

        RptdunFoam.url = NUT.services[3].url;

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
                opt.value = item.text;
                opt.innerHTML = item.text;

                cboCa.add(opt);
            });

        var now = (new Date()).toISOString().substring(0, 10);

        //-----------------------------------------
        // In 1 bản ghi
        //-----------------------------------------
        if (p.records && p.records.length) {

            var selectedRecord = p.records[0];
            var nkdunfoamid = selectedRecord.nkdunfoamid;

            if (!nkdunfoamid) {
                return NUT.notify("⚠️ Bản ghi chưa có nkdunfoamid!", "yellow");
            }

            NUT.ds.select({
                url: RptdunFoam.url + "data/nkdunfoam",
                where: [["nkdunfoamid", "=", nkdunfoamid]],
                orderby: "ngay"
            }, function (resHead) {

                if (!resHead.success || !resHead.result.length) {
                    return NUT.notify("⚠️ Không có dữ liệu!", "yellow");
                }

                var nk = resHead.result[0];

                NUT.ds.select({
                    url: RptdunFoam.url + "data/ctnkdunfoam_v",
                    where: [["nkdunfoamid", "=", nkdunfoamid]]
                }, function (resCT) {

                    if (!resCT.success) {
                        return NUT.notify("⚠️ Không lấy được dữ liệu chi tiết!", "yellow");
                    }

                    var win = window.open(
                        "site/" + n$.user.siteid + "/" + n$.app.appid + "/RptdunFoam.html"
                    );

                    win.onload = function () {

                        var table = win.document.getElementById("tblData");

                        var firstRow = table.rows[0];

                        firstRow.cells[0].textContent =
                            "Ngày: " +
                            (nk.ngay ? new Date(nk.ngay).toLocaleDateString("vi-VN") : "");

                        firstRow.cells[1].textContent =
                            "Ca: " + (nk.ca || "");

                        firstRow.cells[2].textContent =
                            "Tổ trưởng: " + (nk.totruong || "");

                        firstRow.cells[3].textContent = "";

                        var stt = 1;

                        resCT.result.forEach(function (ct) {

                            var row = win.document.createElement("tr");

                            row.innerHTML = `
                                <td>${stt++}</td>
                                <td>${ct.sotem ?? ""}</td>
                                <td>${ct.sotamlot ?? ""}</td>
                                <td>${ct.sltamdun ?? ""}</td>
                                <td>${ct.soxe ?? ""}</td>
                                <td>${ct.somay ?? ""}</td>
                                <td>${ct.maspfoam ?? ""}</td>
                                <td>${ct.klthucte ?? ""}</td>
                                <td>${ct.kldinhmuc ?? ""}</td>
                                <td>${ct.klchenh ?? ""} ${tyle ? "(" + tyle + ")" : ""}</td>
                                <td>${ct.klhang ?? ""}</td>
                                <td>${ct.ghichu ?? ""}</td>
                            `;

                            table.appendChild(row);

                        });

                    };

                });

            });

        }

        //-----------------------------------------
        // popup
        //-----------------------------------------
        else {

            NUT.w2popup.open({

                title: '📃 <i>Báo cáo đùn Foam</i>',
                modal: true,
                width: 300,
                height: 250,

                body: `
                    <table style="margin:auto">

                        <tr>
                            <td>Từ ngày*</td>
                            <td>
                                <input id="datTuNgay"
                                       type="date"
                                       value="${now}">
                            </td>
                        </tr>

                        <tr>
                            <td>Đến ngày*</td>
                            <td>
                                <input id="datDenNgay"
                                       type="date"
                                       value="${now}">
                            </td>
                        </tr>

                        <tr>
                            <td>Ca *</td>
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

                        var datTuNgay = document.getElementById("datTuNgay");
                        var datDenNgay = document.getElementById("datDenNgay");
                        var cboCa = document.getElementById("cboCa");

                        var whereConditions = [
                            ["ngay", ">=", datTuNgay.value],
                            ["ngay", "<=", datDenNgay.value]
                        ];

                        if (cboCa.value !== "") {
                            whereConditions.push(["ca", "=", cboCa.value]);
                        }

                        NUT.ds.select({
                            url: RptdunFoam.url + "data/nkdunfoam",
                            where: whereConditions,
                            orderby: "ngay"
                        }, function (resHead) {

                            if (!resHead.success || !resHead.result.length) {
                                return NUT.notify("⚠️ Không có dữ liệu!", "yellow");
                            }

                            var ids = resHead.result.map(r => r.nkdunfoamid);

                            NUT.ds.select({

                                url: RptdunFoam.url + "data/ctnkdunfoam_v",
                                where: [["nkdunfoamid", "in", ids]]

                            }, function (resCT) {

                                var detailsByID = {};

                                resCT.result.forEach(function (ct) {

                                    var tyle = "";

                                    if (ct.kldinhmuc && ct.klchenh != null) {
                                        tyle = ((ct.klchenh / ct.kldinhmuc) * 100).toFixed(2) + "%";
                                    }
                                    if (!detailsByID[ct.nkdunfoamid]) {
                                        detailsByID[ct.nkdunfoamid] = [];
                                    }

                                    detailsByID[ct.nkdunfoamid].push(ct);

                                });

                                var win = window.open(
                                    "site/" + n$.user.siteid + "/" + n$.app.appid + "/RptdunFoam.html"
                                );

                                win.onload = function () {

                                    var templateTable =
                                        win.document.getElementById("tblData");

                                    resHead.result.forEach(function (nk, index) {

                                        var table =
                                            templateTable.cloneNode(true);

                                        table.removeAttribute("id");

                                        var firstRow = table.rows[0];

                                        firstRow.cells[0].textContent =
                                            "Ngày: " +
                                            (nk.ngay
                                                ? new Date(nk.ngay).toLocaleDateString("vi-VN")
                                                : "");

                                        firstRow.cells[1].textContent =
                                            "Ca: " + (nk.ca || "");

                                        firstRow.cells[2].textContent =
                                            "Tổ trưởng: " + (nk.totruong || "");

                                        firstRow.cells[3].textContent = "";

                                        var stt = 1;

                                        (detailsByID[nk.nkdunfoamid] || [])

                                        
                                            .forEach(function (ct) {
                                                console.log(JSON.stringify(ct));
                                                var tyle = "";

                                                if (ct.kldinhmuc && ct.klchenh != null) {
                                                    tyle = ((ct.klchenh / ct.kldinhmuc) * 100).toFixed(2) + "%";
                                                }
                                                var row =
                                                    win.document.createElement("tr");

                                                row.innerHTML = `
                                                    <td>${stt++}</td>
                                                    <td>${ct.sotem || ""}</td>
                                                    <td>${ct.sotamlot || ""}</td>
                                                    <td>${ct.sltamdun || ""}</td>
                                                    <td>${ct.soxe || ""}</td>
                                                    <td>${ct.somay || ""}</td>
                                                    <td>${ct.maspfoam || ""}</td>
                                                    <td>${ct.klthucte || ""}</td>
                                                    <td>${ct.kldinhmuc || ""}</td>
                                                    <td>${ct.klchenh ?? ""} ${tyle ? "(" + tyle + ")" : ""}</td>
                                                    <td>${ct.klhang || ""}</td>
                                                    <td>${ct.ghichu || ""}</td>
                                                `;

                                                table.appendChild(row);

                                            });

                                        win.document.body.appendChild(table);

                                        if (index < resHead.result.length - 1) {

                                            var pageBreak = win.document.createElement("div");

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

    }
};