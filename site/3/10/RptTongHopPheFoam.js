var RptTongHopPheFoam = {
    run: function (p) {
        p = p || {};
        RptTongHopPheFoam.url = NUT.services[3].url;

        RptTongHopPheFoam.dataUrl = RptTongHopPheFoam.url + "data/tonghoppheFoam_theongay_v";

        var domainObj = NUT.domains[1092] || {};
        var items = domainObj.items || [];

        var cboCa = document.createElement("select");
        cboCa.id = "cboCa";
        cboCa.className = 'w2ui-input';
        cboCa.style.width = "230px";
        var optAllCa = document.createElement("option");
        optAllCa.value = "";
        optAllCa.innerHTML = "Tất cả ca";
        cboCa.add(optAllCa);
        items.filter(item => item.text && item.text.trim() !== "").sort((a, b) => a.id - b.id).forEach(function (item) {
            var opt = document.createElement("option");
            opt.value = item.text || "";
            opt.innerHTML = item.text || "";
            cboCa.add(opt);
        });
        cboCa.value = "";

        var cboCongDoan = document.createElement("select");
        cboCongDoan.id = "cboCongDoan";
        cboCongDoan.className = 'w2ui-input';
        cboCongDoan.style.width = "230px";
        [["", "Tất cả công đoạn"], ["Đùn", "Đùn"], ["Dán", "Dán"], ["Đóng", "Đóng"]].forEach(function (pair) {
            var opt = document.createElement("option");
            opt.value = pair[0];
            opt.innerHTML = pair[1];
            cboCongDoan.add(opt);
        });
        cboCongDoan.value = "";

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

        if (p.popup || (!p.records && typeof p.records === 'undefined')) {
            NUT.w2popup.open({
                title: '📃 <i>Báo cáo thống kê phế Foam (Đùn - Dán - Đóng)</i>',
                modal: true,
                width:  450,
                height: 280,
                body: `
                    <table style='margin:auto'>
                        <tr>
                            <td>Từ ngày*</td>
                            <td><input id='datTuNgay' type='date' value='${now}'/></td>
                        </tr>
                        <tr>
                            <td>Đến ngày*</td>
                            <td><input id='datDenNgay' type='date' value='${now}'/></td>
                        </tr>
                        <tr>
                            <td>Ca</td>
                            <td colspan='3'>` + cboCa.outerHTML + `</td>
                        </tr>
                        <tr>
                            <td>Công đoạn</td>
                            <td colspan='3'>` + cboCongDoan.outerHTML + `</td>
                        </tr>
                    </table>
                `,
                actions: {
                    "_Close": function () {
                        NUT.w2popup.close();
                    },
                    "_Ok": function () {
                        var cboCa = document.getElementById("cboCa");
                        var cboCongDoan = document.getElementById("cboCongDoan");
                        var datTuNgay = document.getElementById("datTuNgay");
                        var datDenNgay = document.getElementById("datDenNgay");

                        if (!datTuNgay.value || !datDenNgay.value) {
                            return NUT.notify("⚠️ Chọn từ ngày và đến ngày!", "yellow");
                        }

                        var whereConditions = [
                            ["ngay", ">=", datTuNgay.value + "T00:00:00"],
                            ["ngay", "<", addOneDayStr(datDenNgay.value) + "T00:00:00"]
                        ];
                        if (cboCa.value !== "") {
                            whereConditions.push(["ca", "=", cboCa.value]);
                        }
                        if (cboCongDoan.value !== "") {
                            whereConditions.push(["congdoan", "=", cboCongDoan.value]);
                        }


                        console.log("RptTongHopPheFoam whereConditions:", whereConditions);

                        NUT.ds.select({
                            url: RptTongHopPheFoam.dataUrl,
                            where: whereConditions,
                            orderby: "ngay, ca, congdoan",
                            limit: 100000,
                            top: 100000,
                            pagesize: 100000
                        }, function (res) {
                            if (!res.success || !res.result.length) {
                                return NUT.notify("⚠️ Không có dữ liệu phế Foam trong khoảng thời gian đã chọn!", "yellow");
                            }

                        
                            console.log("RptTongHopPheFoam số dòng nhận được:", res.result.length);

                            var win = window.open("site/" + n$.user.siteid + "/" + n$.app.appid + "/RptTongHopPheFoam.html");
                            win.onload = function () {
                                var groupsContainer = win.document.getElementById("groupsContainer");
                                var dayTemplate = win.document.getElementById("dayTemplate");
                                if (!groupsContainer || !dayTemplate) return;

                            
                                var groups = [];
                                var groupMap = {};
                                res.result.forEach(function (r) {
                                    var key = r.ngay ? new Date(r.ngay).toDateString() : "";
                                    if (!groupMap[key]) {
                                        groupMap[key] = {
                                            ngay: r.ngay,
                                            rows: []
                                        };
                                        groups.push(groupMap[key]);
                                    }
                                    groupMap[key].rows.push(r);
                                });

                                groups.forEach(function (group) {
                                    var block = dayTemplate.cloneNode(true);
                                    block.removeAttribute("id");
                                    block.style.display = "";

                                    var ngayFormatted = formatDate(group.ngay);
                                    block.querySelector(".dayLabel").innerText = ngayFormatted;

                                    var tbody = block.querySelector("tbody");
                                    var tongkgCell = block.querySelector(".tongkg");
                                    tbody.innerHTML = "";

                                    let stt = 1;
                                    let tongKg = 0;
                                    group.rows.forEach(function (r) {
                                        var kg = Number(r.kg || 0);
                                        if (isNaN(kg)) kg = 0;
                                        var sl = Number(r.sl || 0);
                                        if (isNaN(sl)) sl = 0;
                                        tongKg += kg;

                                        var row = win.document.createElement("tr");
                                        row.innerHTML = `
                                        <td>${stt++}</td>
                                        <td>${ngayFormatted}</td>
                                        <td>${r.ca || ""}</td>
                                        <td>${r.totruong || ""}</td>
                                        <td>${r.seri || ""}</td>
                                        <td>${r.maspfoam || ""}</td>
                                        <td>${r.congdoan || ""}</td>
                                        <td>${r.may || ""}</td>
                                        <td>${sl.toLocaleString('vi-VN')}</td>
                                        <td>${kg.toLocaleString('vi-VN')}</td>
                                        <td>${r.nguyennhan || ""}</td>
                                        <td>${r.phanloai || ""}</td>
                                    `;
                                        tbody.appendChild(row);
                                    });

                                    if (tongkgCell) {
                                        tongkgCell.innerHTML = tongKg.toLocaleString('vi-VN');
                                    }

                                    groupsContainer.appendChild(block);
                                });

                                dayTemplate.remove();
                            };
                        });
                    }
                }
            });
        } else {
            NUT.notify("không có bản ghi nào được chọn!", "yellow");
        }
    }
};
