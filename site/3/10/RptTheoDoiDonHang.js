var RptTheoDoiDonHang = {
    chartTrend: null,
    chartCoCau: null,
    url: NUT.services[3].url,
    dsDonHang: [],
    groupMode: 'ngay', // 'ngay' | 'tuan'

    run: function (p) {
        var a = NUT.createWindowTitle("RptTheoDoiDonHang", divTitle);
        if (!a) return;

        a.innerHTML = "📦 Theo dõi đơn hàng";

        a.div.innerHTML = `
            <div id="toolbarDonHang"></div>
            <div id="divDonHangDash" class="nut-full"></div>
        `;

        this.initLayout();
        this.pullDonHangList();
    },

    initLayout: function () {
        divDonHangDash.innerHTML = `
            <style>
                .ddh-wrap{
                    display:flex;
                    flex-direction:column;
                    height:100%;
                    gap:18px;
                    padding:16px;
                    background:linear-gradient(160deg,#eef2f9 0%,#f7f9fc 45%,#f9fafc 100%);
                    font-family:inherit;
                    -webkit-font-smoothing:antialiased;
                }
                .ddh-row{
                    display:flex;
                    gap:18px;
                    flex-wrap:wrap;
                }
                .ddh-card{
                    flex:1;
                    min-width:280px;
                    background:rgba(255,255,255,0.92);
                    backdrop-filter:saturate(140%);
                    border-radius:20px;
                    box-shadow:0 4px 14px rgba(20,30,60,0.06), 0 1px 2px rgba(20,30,60,0.04);
                    padding:18px 20px;
                    border:1px solid rgba(20,30,60,0.05);
                    transition:transform .28s cubic-bezier(.22,1,.36,1), box-shadow .28s cubic-bezier(.22,1,.36,1);
                }
                .ddh-card:hover{
                    transform:translateY(-3px);
                    box-shadow:0 14px 30px rgba(20,30,60,0.12), 0 2px 6px rgba(20,30,60,0.06);
                }

                /* ---- KPI cards ---- */
                .kpi-card{ display:flex; flex-direction:column; gap:14px; }
                .kpi-card-top{ display:flex; align-items:center; gap:14px; }
                .kpi-icon-badge{
                    flex:0 0 auto;
                    width:46px; height:46px;
                    border-radius:14px;
                    display:flex; align-items:center; justify-content:center;
                    font-size:21px;
                    box-shadow:inset 0 0 0 1px rgba(255,255,255,0.4);
                    transition:transform .28s cubic-bezier(.22,1,.36,1);
                }
                .ddh-card:hover .kpi-icon-badge{ transform:scale(1.08) rotate(-4deg); }
                .kpi-card.blue   .kpi-icon-badge{ background:linear-gradient(135deg,rgba(47,128,237,0.16),rgba(47,128,237,0.08)); color:#2f80ed; }
                .kpi-card.green  .kpi-icon-badge{ background:linear-gradient(135deg,rgba(39,174,96,0.16),rgba(39,174,96,0.08)); color:#27ae60; }
                .kpi-card.orange .kpi-icon-badge{ background:linear-gradient(135deg,rgba(242,153,74,0.18),rgba(242,153,74,0.08)); color:#f2994a; }
                .kpi-card.red    .kpi-icon-badge{ background:linear-gradient(135deg,rgba(235,87,87,0.16),rgba(235,87,87,0.08)); color:#eb5757; }

                .kpi-content{ display:flex; flex-direction:column; gap:3px; min-width:0; }
                .ddh-kpi-title{
                    font-size:12.5px;
                    font-weight:600;
                    color:#8792a2;
                    text-transform:uppercase;
                    letter-spacing:.5px;
                }
                .ddh-kpi-value{
                    font-size:28px;
                    font-weight:800;
                    letter-spacing:.2px;
                    font-variant-numeric:tabular-nums;
                    line-height:1.1;
                }
                .kpi-blue{ color:#2f80ed }
                .kpi-green{ color:#27ae60 }
                .kpi-orange{ color:#f2994a }
                .kpi-red{ color:#eb5757 }

                .ddh-chart-title{
                    font-weight:700;
                    margin-bottom:12px;
                    font-size:14.5px;
                    color:#1f2937;
                    display:flex;
                    justify-content:space-between;
                    align-items:center;
                }

                .ddh-card canvas{
                    height:280px!important;
                }

                .ddh-progress-outer{
                    width:100%;
                    height:12px;
                    background:#eef1f6;
                    border-radius:999px;
                    overflow:hidden;
                    box-shadow:inset 0 1px 2px rgba(20,30,60,0.06);
                }
                .ddh-progress-inner{
                    height:100%;
                    border-radius:999px;
                    background:linear-gradient(90deg,#2f80ed,#27ae60);
                    background-size:200% 100%;
                    transition:width .7s cubic-bezier(.22,1,.36,1);
                    width:0%;
                    box-shadow:0 0 8px rgba(47,128,237,0.5);
                }

                /* ---- Toggle segmented control ---- */
                .ddh-toggle{
                    display:flex;
                    gap:2px;
                    background:#eef1f6;
                    padding:3px;
                    border-radius:999px;
                    box-shadow:inset 0 1px 2px rgba(20,30,60,0.06);
                }
                .ddh-toggle button{
                    border:none;
                    background:transparent;
                    border-radius:999px;
                    padding:6px 16px;
                    font-size:12.5px;
                    font-weight:600;
                    cursor:pointer;
                    color:#697386;
                    transition:all .25s cubic-bezier(.22,1,.36,1);
                }
                .ddh-toggle button:hover:not(.active){
                    color:#2f80ed;
                }
                .ddh-toggle button.active{
                    background:linear-gradient(135deg,#3d8bf0,#2f6fe0);
                    color:#fff;
                    box-shadow:0 4px 10px rgba(47,128,237,0.35);
                }

                @media (max-width: 1024px){
                    .ddh-card{ min-width:calc(50% - 9px); }
                }
                @media (max-width: 680px){
                    .ddh-card{ min-width:100%; }
                }

                /* ---- Căn chỉnh toolbar (ô chọn đơn hàng + nút Làm mới) ---- */
                #toolbarDonHang{
                    display:flex !important;
                    align-items:center !important;
                }
                #toolbarDonHang td{
                    vertical-align:middle !important;
                }
                #selDonHang{
                    height:38px !important;
                    box-sizing:border-box !important;
                }
            </style>

            <div class="ddh-wrap">
                <div class="ddh-row">
                    <div id="kpiSoLuongDat" class="ddh-card kpi-card blue">
                        <div class="kpi-card-top">
                            <div class="kpi-icon-badge">📋</div>
                            <div class="kpi-content">
                                <div class="ddh-kpi-title">SL tấm đặt</div>
                                <div class="ddh-kpi-value kpi-blue">0</div>
                            </div>
                        </div>
                    </div>
                    <div id="kpiDaDongGoi" class="ddh-card kpi-card green">
                        <div class="kpi-card-top">
                            <div class="kpi-icon-badge">🏭</div>
                            <div class="kpi-content">
                                <div class="ddh-kpi-title">Đã đóng gói</div>
                                <div class="ddh-kpi-value kpi-green">0</div>
                            </div>
                        </div>
                    </div>
                    <div id="kpiHoanThanh" class="ddh-card kpi-card orange">
                        <div class="kpi-card-top">
                            <div class="kpi-icon-badge">📈</div>
                            <div class="kpi-content">
                                <div class="ddh-kpi-title">% Hoàn thành</div>
                                <div class="ddh-kpi-value kpi-orange">0%</div>
                            </div>
                        </div>
                        <div class="ddh-progress-outer">
                            <div id="progressBar" class="ddh-progress-inner"></div>
                        </div>
                    </div>
                    <div id="kpiConThieu" class="ddh-card kpi-card red">
                        <div class="kpi-card-top">
                            <div class="kpi-icon-badge">⏳</div>
                            <div class="kpi-content">
                                <div class="ddh-kpi-title">Còn thiếu</div>
                                <div class="ddh-kpi-value kpi-red">0</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="ddh-row">
                    <div class="ddh-card" style="flex:2">
                        <div class="ddh-chart-title">
                            <span>Tiến độ đóng gói theo thời gian</span>
                            <div class="ddh-toggle">
                                <button id="btnTheoNgay" class="active">Ngày</button>
                                <button id="btnTheoTuan">Tuần</button>
                            </div>
                        </div>
                        <canvas id="chartTrendDonHang"></canvas>
                    </div>

                    <div class="ddh-card">
                        <div class="ddh-chart-title">Cơ cấu mã hàng trong đơn</div>
                        <canvas id="chartCoCauMaHang"></canvas>
                    </div>
                </div>
            </div>
        `;

        document.querySelector("#btnTheoNgay").onclick = () => {
            this.groupMode = 'ngay';
            document.querySelector("#btnTheoNgay").classList.add('active');
            document.querySelector("#btnTheoTuan").classList.remove('active');
            this.renderTrend();
        };

        document.querySelector("#btnTheoTuan").onclick = () => {
            this.groupMode = 'tuan';
            document.querySelector("#btnTheoTuan").classList.add('active');
            document.querySelector("#btnTheoNgay").classList.remove('active');
            this.renderTrend();
        };
    },

    // Lấy danh sách đơn hàng để đổ vào dropdown (dùng luôn theodoidonhang_v, lọc trùng theo donhangid)
    pullDonHangList: function () {
        NUT.ds.select({
            url: this.url + "data/theodoidonhang_v"
        }, (res) => {
            if (!res.success || !res.result.length) {
                return NUT.notify("⚠️ Không có đơn hàng nào!", "yellow");
            }
            // View trả về nhiều dòng/đơn (theo từng masp), lọc lấy duy nhất mỗi donhangid
            var seen = {};
            this.dsDonHang = res.result.filter(r => {
                if (seen[r.donhangid]) return false;
                seen[r.donhangid] = true;
                return true;
            });
            this.initToolbar();
            this.pullDataDonHang(this.dsDonHang[0].donhangid);
        });
    },

    // Tìm nút "Làm mới" trong toolbar (w2toolbar) và tô điểm màu sắc/bo góc/hover bằng inline style !important
    // Cấu trúc DOM thật của w2toolbar: <div id="tb_<name>_item_<id>" class="w2ui-tb-button ..."><div class="w2ui-tb-icon">..</div><div class="w2ui-tb-text">..</div></div>
    styleRefreshButton: function () {
        var applyStyle = () => {
            // Target đúng theo id chuẩn mà w2toolbar sinh ra (đã xác nhận qua DevTools)
            var outer = document.querySelector('#tb_toolbarDonHang_item_lamMoi');

            // Fallback: dò theo nội dung chữ "Làm mới" nếu vì lý do gì đó id không khớp
            if (!outer) {
                var toolbarEl = document.querySelector('#toolbarDonHang');
                if (!toolbarEl) return false;
                var all = toolbarEl.querySelectorAll('div, td, span, button, a');
                for (var i = 0; i < all.length; i++) {
                    var el = all[i];
                    var txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
                    if (txt === 'Làm mới' && el.children.length >= 1 && el.children.length <= 3) {
                        outer = el;
                        break;
                    }
                }
            }
            if (!outer) return false;

            // Làm trong suốt nền/viền của icon + chữ bên trong để lớp gradient của nút hiển thị trọn vẹn,
            // đồng thời ép icon + chữ sang màu trắng
            var inner = outer.querySelectorAll('*');
            for (var j = 0; j < inner.length; j++) {
                inner[j].style.setProperty('background', 'transparent', 'important');
                inner[j].style.setProperty('color', '#fff', 'important');
                inner[j].style.setProperty('border', 'none', 'important');
            }

            var setBase = () => {
                outer.style.setProperty('background', 'linear-gradient(135deg,#3d8bf0,#2f6fe0)', 'important');
                outer.style.setProperty('color', '#fff', 'important');
                outer.style.setProperty('border', 'none', 'important');
                outer.style.setProperty('border-radius', '10px', 'important');
                outer.style.setProperty('height', '38px', 'important');
                outer.style.setProperty('width', 'auto', 'important');
                outer.style.setProperty('min-width', '0', 'important');
                outer.style.setProperty('padding', '0 20px', 'important');
                outer.style.setProperty('display', 'inline-flex', 'important');
                outer.style.setProperty('align-items', 'center', 'important');
                outer.style.setProperty('justify-content', 'center', 'important');
                outer.style.setProperty('gap', '8px', 'important');
                outer.style.setProperty('box-sizing', 'border-box', 'important');
                outer.style.setProperty('cursor', 'pointer', 'important');
                outer.style.setProperty('font-weight', '600', 'important');
                outer.style.setProperty('font-size', '13px', 'important');
                outer.style.setProperty('box-shadow', '0 3px 10px rgba(47,128,237,0.32)', 'important');
                outer.style.setProperty('transform', 'translateY(0)', 'important');
                outer.style.setProperty('transition',
                    'transform .25s cubic-bezier(.22,1,.36,1), box-shadow .25s cubic-bezier(.22,1,.36,1), background .25s ease',
                    'important');
            };
            setBase();

            // Icon fa-refresh không hiển thị rõ nhưng vẫn chiếm chỗ khiến chữ bị lệch trái -> ẩn hẳn đi
            var iconWrap = outer.querySelector('.w2ui-tb-icon');
            if (iconWrap) iconWrap.style.setProperty('display', 'none', 'important');

            // Chữ "Làm mới" canh giữa, bỏ margin/padding lệch mặc định của w2ui
            var textWrap = outer.querySelector('.w2ui-tb-text');
            if (textWrap) {
                textWrap.style.setProperty('margin', '0', 'important');
                textWrap.style.setProperty('padding', '0', 'important');
                textWrap.style.setProperty('text-align', 'center', 'important');
                textWrap.style.setProperty('width', 'auto', 'important');
            }

            outer.addEventListener('mouseenter', () => {
                outer.style.setProperty('background', 'linear-gradient(135deg,#4d97f4,#2f6fe0)', 'important');
                outer.style.setProperty('transform', 'translateY(-2px)', 'important');
                outer.style.setProperty('box-shadow', '0 10px 22px rgba(47,128,237,0.42)', 'important');
            });
            outer.addEventListener('mouseleave', () => {
                setBase();
            });
            outer.addEventListener('mousedown', () => {
                outer.style.setProperty('transform', 'translateY(0)', 'important');
                outer.style.setProperty('box-shadow', '0 4px 10px rgba(47,128,237,0.3)', 'important');
            });
            outer.addEventListener('mouseup', () => {
                outer.style.setProperty('transform', 'translateY(-2px)', 'important');
                outer.style.setProperty('box-shadow', '0 10px 22px rgba(47,128,237,0.42)', 'important');
            });

            return true;
        };

        if (!applyStyle()) {
            // w2toolbar có thể vẽ DOM bất đồng bộ, thử lại sau 1 nhịp
            setTimeout(applyStyle, 50);
        }
    },

    initToolbar: function () {
        NUT.w2ui['toolbarDonHang'] || new NUT.w2toolbar({
            box: '#toolbarDonHang',
            name: 'toolbarDonHang',
            items: [
                { type: 'html', id: 'chonDonHang', html: '<div style="position:relative;display:inline-block;"><select id="selDonHang" style="min-width:280px;padding:6px 36px 6px 12px;border-radius:10px;border:1px solid #dbe1ea;background:#fff;color:#374151;font-size:13px;font-weight:500;box-shadow:0 1px 2px rgba(20,30,60,0.05);outline:none;cursor:pointer;transition:border-color .2s ease,box-shadow .2s ease;-webkit-appearance:none;-moz-appearance:none;appearance:none;"></select><svg id="iconSelDonHang" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b7684" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="position:absolute;right:12px;top:50%;margin-top:-7px;pointer-events:none;transition:transform .25s cubic-bezier(.22,1,.36,1);transform:rotate(0deg);"><polyline points="6 9 12 15 18 9"></polyline></svg></div>' },
                { type: 'button', id: 'lamMoi', text: 'Làm mới', icon: 'fa fa-refresh' }
            ],
            onClick: (e) => {
                if (e.target === 'lamMoi') {
                    var sel = document.getElementById('selDonHang').value;
                    this.pullDataDonHang(sel);
                }
            }
        }).render('#toolbarDonHang');

        // Gắn style hiện đại cho nút "Làm mới" (dò theo id chuẩn w2toolbar, có fallback theo nội dung chữ)
        this.styleRefreshButton();

        var selEl = document.getElementById('selDonHang');
        var iconSelEl = document.getElementById('iconSelDonHang');

        // Xoay mũi tên khi mở/đóng dropdown (select không có sự kiện "open" chuẩn,
        // nên dùng focus = lúc bấm mở, blur/change = lúc đóng lại)
        if (iconSelEl) {
            var xoayMoIcon = () => iconSelEl.style.setProperty('transform', 'rotate(180deg)', 'important');
            var xoayDongIcon = () => iconSelEl.style.setProperty('transform', 'rotate(0deg)', 'important');

            selEl.addEventListener('mousedown', xoayMoIcon);
            selEl.addEventListener('focus', xoayMoIcon);
            selEl.addEventListener('blur', xoayDongIcon);
            selEl.addEventListener('change', xoayDongIcon);
        }

        selEl.innerHTML = this.dsDonHang.map(d =>
            `<option value="${d.donhangid}">${(d.sochungtu || ('Đơn #' + d.donhangid))} - ${d.tenkhachhang || 'Chưa rõ khách hàng'}</option>`
        ).join('');

        // Chọn đơn hàng xong là tự động làm mới dữ liệu ngay
        selEl.onchange = () => {
            this.pullDataDonHang(selEl.value);
        };
    },

    // Lấy dữ liệu KPI (tổng hợp theo masp, đã tính sẵn tylehoanthanh) + dữ liệu theo ngày cho biểu đồ
    pullDataDonHang: function (donhangid) {
        if (!donhangid) return;

        NUT.ds.select({
            url: this.url + "data/theodoidonhang_v",
            where: [["donhangid", "=", donhangid]]
        }, (res) => {
            if (!res.success || !res.result.length) {
                return NUT.notify("⚠️ Đơn hàng này chưa có dữ liệu sản xuất!", "yellow");
            }
            this.kpiData = res.result;
            this.renderKpi();
            this.renderCoCau();
        });

        NUT.ds.select({
            url: this.url + "data/theodoidonhang_ngay_v",
            where: [["donhangid", "=", donhangid]]
        }, (res) => {
            if (!res.success || !res.result.length) {
                this.rawData = [];
                return;
            }
            this.rawData = res.result;
            this.renderTrend();
        });
    },

    // KPI lấy trực tiếp từ theodoidonhang_v (mỗi dòng là 1 masp trong đơn, đã có tylehoanthanh/conthieu sẵn)
    renderKpi: function () {
        var data = this.kpiData || [];

        var tongDat = 0;
        var tongDongGoi = 0;
        var tongConThieu = 0;

        data.forEach(r => {
            tongDat += Number(r.soluongdat || 0);
            tongDongGoi += Number(r.sldongdat || 0);
            tongConThieu += Number(r.conthieu || 0);
        });

        var tyle = tongDat === 0 ? 0 : (tongDongGoi * 100 / tongDat);
        var conThieu = Math.max(tongConThieu, 0);

        this.animateNumber(document.querySelector("#kpiSoLuongDat .ddh-kpi-value"), tongDat);
        this.animateNumber(document.querySelector("#kpiDaDongGoi .ddh-kpi-value"), tongDongGoi);
        this.animateNumber(document.querySelector("#kpiHoanThanh .ddh-kpi-value"), tyle, "%", 1);
        this.animateNumber(document.querySelector("#kpiConThieu .ddh-kpi-value"), conThieu);

        document.querySelector("#progressBar").style.width = Math.min(tyle, 100) + "%";

        var kpiHT = document.querySelector("#kpiHoanThanh");
        if (tyle >= 100) {
            kpiHT.style.background = "linear-gradient(160deg,rgba(39,174,96,0.08),rgba(255,255,255,0.92))";
            kpiHT.style.boxShadow = "0 4px 14px rgba(39,174,96,0.15)";
        } else if (tyle < 50) {
            kpiHT.style.background = "linear-gradient(160deg,rgba(235,87,87,0.07),rgba(255,255,255,0.92))";
            kpiHT.style.boxShadow = "0 4px 14px rgba(235,87,87,0.12)";
        } else {
            kpiHT.style.background = "";
            kpiHT.style.boxShadow = "";
        }
    },

    // Gom dữ liệu theo ngày hoặc theo tuần rồi vẽ line chart cộng dồn (lũy kế) so với kế hoạch
    renderTrend: function () {
        var data = this.rawData || [];
        if (!data.length) return;

        // Tổng kế hoạch lấy từ KPI (theodoidonhang_v) để chuẩn, tránh lệch do trùng dòng theo ngày
        var tongKeHoach = (this.kpiData || []).reduce((a, r) => a + Number(r.soluongdat || 0), 0);

        function toWeekLabel(d) {
            var date = new Date(d);
            var onejan = new Date(date.getFullYear(), 0, 1);
            var week = Math.ceil((((date - onejan) / 86400000) + onejan.getDay() + 1) / 7);
            return "Tuần " + week + "/" + date.getFullYear();
        }

        function toDayLabel(d) {
            var date = new Date(d);
            return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
        }

        var map = {};
        data.forEach(r => {
            var key = this.groupMode === 'tuan' ? toWeekLabel(r.ngay) : toDayLabel(r.ngay);
            if (!map[key]) map[key] = { dongdat: 0, phe: 0, sortKey: new Date(r.ngay).getTime() };
            map[key].dongdat += Number(r.sldongdat || 0);
            map[key].phe += Number(r.slphedg || 0);
        }, this);

        var keys = Object.keys(map).sort((a, b) => map[a].sortKey - map[b].sortKey);

        var labels = [];
        var luyke = [];
        var phe = [];
        var kehoachLine = [];
        var running = 0;

        keys.forEach(k => {
            running += map[k].dongdat;
            labels.push(k);
            luyke.push(running);
            phe.push(map[k].phe);
            kehoachLine.push(tongKeHoach);
        });

        var canvas = document.querySelector('#chartTrendDonHang');
        if (!canvas) return;
        var ctx = canvas.getContext('2d');
        if (this.chartTrend) this.chartTrend.destroy();

        this.chartTrend = new Chart(ctx, {
            data: {
                labels: labels,
                datasets: [
                    {
                        type: 'line',
                        label: 'Lũy kế đóng gói',
                        data: luyke,
                        borderColor: '#2f80ed',
                        backgroundColor: 'rgba(47,128,237,0.12)',
                        fill: true,
                        tension: 0.3,
                        pointRadius: 3,
                        pointHoverRadius: 6,
                        yAxisID: 'y'
                    },
                    {
                        type: 'line',
                        label: 'Kế hoạch (tổng đơn)',
                        data: kehoachLine,
                        borderColor: '#f2994a',
                        borderDash: [6, 4],
                        pointRadius: 0,
                        fill: false,
                        yAxisID: 'y'
                    },
                    {
                        type: 'bar',
                        label: 'Phế',
                        data: phe,
                        backgroundColor: 'rgba(235,87,87,0.6)',
                        borderRadius: 4,
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: 'index', intersect: false },
                plugins: {
                    legend: { position: 'top' },
                    tooltip: {
                        callbacks: {
                            label: function (ctx) {
                                var v = ctx.raw == null ? 0 : Number(ctx.raw);
                                return ctx.dataset.label + ': ' + v.toLocaleString('vi-VN');
                            }
                        }
                    }
                },
                scales: {
                    x: { grid: { display: false } },
                    y: {
                        beginAtZero: true,
                        position: 'left',
                        title: { display: true, text: 'Số tấm (lũy kế)' },
                        grid: { color: "rgba(0,0,0,0.05)" }
                    },
                    y1: {
                        beginAtZero: true,
                        position: 'right',
                        title: { display: true, text: 'Phế' },
                        grid: { drawOnChartArea: false }
                    }
                }
            }
        });
    },

    renderCoCau: function () {
        var data = this.kpiData || [];
        var map = {};

        data.forEach(r => {
            var key = (r.mamau || '') + '_' + (r.quycach || '') || r.masp || 'Khác';
            if (!map[key]) map[key] = 0;
            map[key] += Number(r.sldongdat || 0);
        });

        var labels = Object.keys(map);
        var values = labels.map(k => map[k]);

        var palette = ['#2f80ed', '#27ae60', '#f2994a', '#eb5757', '#9b51e0', '#56ccf2', '#f2c94c', '#219653'];

        var canvas = document.querySelector('#chartCoCauMaHang');
        if (!canvas) return;
        var ctx = canvas.getContext('2d');
        if (this.chartCoCau) this.chartCoCau.destroy();

        this.chartCoCau = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: values,
                    backgroundColor: labels.map((_, i) => palette[i % palette.length]),
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } },
                    tooltip: {
                        callbacks: {
                            label: function (ctx) {
                                var v = ctx.raw == null ? 0 : Number(ctx.raw);
                                return ctx.label + ': ' + v.toLocaleString('vi-VN') + ' tấm';
                            }
                        }
                    }
                }
            }
        });
    },

    animateNumber: function (el, end, suffix = "", decimals = 0) {
        if (!el) return;
        let start = 0;
        let duration = 800;
        let startTime = null;

        function animate(time) {
            if (!startTime) startTime = time;
            let progress = time - startTime;
            let value = Math.min(progress / duration * end, end);
            let shown = Number(value).toLocaleString('vi-VN', {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals
            });
            el.innerText = shown + suffix;
            if (progress < duration) requestAnimationFrame(animate);
        }

        requestAnimationFrame(animate);
    }
};