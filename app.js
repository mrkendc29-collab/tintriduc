/* TIN TRÍ ĐỨC - app cho giáo viên và học sinh. Made by MrHung */
(function () {
  'use strict';
  var PB = '1.0.0';
  // Các hàm máy chủ mà app cần. Thiếu hàm nào thì báo đúng tên hàm đó
  var CAN = ['dangNhap', 'doiMa', 'taiHS', 'baoXong', 'taiGV', 'chiTietHS', 'luuDiem', 'xoaDiem', 'capLaiPin', 'giaoBai', 'dongBai', 'muonPhong', 'huyMuon', 'baoHong', 'daSua'];
  var $ = function (id) { return document.getElementById(id); };
  var app = $('app'), hop = $('hop'), khungTin = $('tin');
  var laIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var laZalo = /Zalo|FBAN|FBAV|Instagram/i.test(navigator.userAgent);
  var laApp = navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  var laDT = laIOS || /Android/.test(navigator.userAgent);

  // Trạng thái của app
  var S = { vai: 'hs', trang: '', phien: null, dl: null, dang: false, loi: '', lop: '', chon: '', gan: [], diem: 8, nd: '', loc: 'tat', lopKQ: '', tim: '', phong: 0, tuan: '' };
  var moiCai = null, lanTai = 0;

  /* ---------- Tiện ích ---------- */
  // Mọi chữ lấy từ máy chủ đều qua hàm này để không bị hiểu nhầm thành mã HTML
  function e(x) { return String(x === undefined || x === null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function so(d) { return d === null || d === undefined ? '–' : String(d).replace('.', ','); }
  // Màu điểm theo đúng quy định của tổ
  function mau(d) { return d === null || d === undefined ? 'dx' : d >= 10 ? 'd10' : d >= 9 ? 'd9' : d > 7.5 ? 'd8' : d >= 7 ? 'd7' : 'd0'; }
  function oDiem(d) { return '<span class="d ' + mau(d) + '">' + so(d) + '</span>'; }
  function ngayVN(s) { var p = String(s || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : ''; }
  function ngayNgan(s) { return ngayVN(s).slice(0, 5); }
  function cong(s, n) { var p = s.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n)).toISOString().slice(0, 10); }
  function thu(s) { var p = s.split('-'), t = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay(); return t === 0 ? 8 : t + 1; }
  function tenThu(n) { return n === 8 ? 'Chủ nhật' : 'Thứ ' + ['', '', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy'][n]; }
  function hoa(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function tat(ten) { var p = String(ten || '').replace(/^(thầy|cô)\s+/i, '').trim().split(/\s+/); return ((p.length > 1 ? p[p.length - 2].charAt(0) : '') + p[p.length - 1].charAt(0)).toUpperCase(); }
  function maMoi(d) { var b = new Uint8Array(8); crypto.getRandomValues(b); return d + Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').toUpperCase(); }
  function gonLop(x) { return String(x).normalize('NFC').toLowerCase().replace(/^lớp\s*/, '').replace(/\s/g, ''); }

  var HINH = {
    nha: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z', nhom: 'M9 11a4 4 0 100-8 4 4 0 000 8M2 21c0-4 3-7 7-7s7 3 7 7M16 3.500a4 4 0 010 7M18 14.500c2.500 1 4 3.500 4 6.500',
    cot: 'M4 21V11M12 21V4M20 21v-7M2 21h20', may: 'M3 4h18v12H3zM8 21h8M12 16v5', o: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    ds: 'M9 6h12M9 12h12M9 18h12M3 6l1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2', nguoi: 'M12 12a4.500 4.500 0 100-9 4.500 4.500 0 000 9M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7',
    tai: 'M20 11a8 8 0 10-2.300 6.300M20 4v7h-7',
    'sách': 'M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14', 'đồng hồ': 'M12 21a9 9 0 100-18 9 9 0 000 18M12 7v5l3 3', 'giấy': 'M6 2h8l5 5v15H6zM14 2v5h5M9 13h7M9 17h7',
    'bảng': 'M3 4h18v16H3zM3 10h18M3 15h18M9 4v16', game: 'M7 7h10a5 5 0 015 5v3a3 3 0 01-5 2l-1-1H8l-1 1a3 3 0 01-5-2v-3a5 5 0 015-5zM7 10v4M5 12h4M16 11h.01M18 13h.01', chat: 'M4 4h16v12H10l-5 5v-5H4zM8 9h8M8 12h5'
  };
  function hinh(t) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (HINH[t] || HINH.o) + '"/></svg>'; }

  /* ---------- Lưu trên máy: chỉ giữ lâu khi người dùng chọn ---------- */
  function kho(lau) { try { return lau ? window.localStorage : window.sessionStorage; } catch (x) { return null; } }
  function cat(k, v, lau) { try { kho(lau).setItem('ttd_' + k, JSON.stringify(v)); } catch (x) { /* máy chặn lưu thì app vẫn chạy */ } }
  function lay(k) { for (var i = 0; i < 2; i++) { try { var v = kho(i === 1).getItem('ttd_' + k); if (v) return JSON.parse(v); } catch (x) { /* bỏ qua */ } } return null; }
  function xoaMay() { ['phien', 'dl'].forEach(function (k) { [true, false].forEach(function (l) { try { kho(l).removeItem('ttd_' + k); } catch (x) { /* bỏ qua */ } }); }); }

  /* ---------- Gọi máy chủ ---------- */
  function linkDung() { return typeof TTD_LINK === 'string' && /^https?:\/\/.+\/exec$/.test(TTD_LINK.trim()); }
  function goi(ham, dl) {
    if (!linkDung()) return Promise.reject(new Error('Chưa dán link máy chủ. Thầy cô mở file config.js trên GitHub và dán link kết thúc bằng /exec.'));
    var dung = new AbortController(), hen = setTimeout(function () { dung.abort(); }, 35000), theLuc = S.phien && S.phien.the;
    // Gửi dạng chữ thường để Google không chặn yêu cầu từ GitHub Pages
    return fetch(TTD_LINK.trim(), { method: 'POST', body: JSON.stringify({ ham: ham, the: theLuc || '', dl: dl || {} }), signal: dung.signal, redirect: 'follow' })
      .then(function (r) { return r.text(); })
      .then(function (t) {
        clearTimeout(hen);
        var o; try { o = JSON.parse(t); } catch (x) { throw new Error('Máy chủ trả lời không đúng. Kiểm tra link /exec và mục Who has access phải là Anyone.'); }
        if (o.ok) return o.kq;
        if (o.ma === 'HET_HAN' && S.phien && S.phien.the === theLuc) { thoat(); S.loi = o.loi; veVao(); }
        var l = new Error(o.loi || 'Máy chủ báo lỗi.'); l.ma = o.ma; throw l;
      }, function (x) {
        clearTimeout(hen);
        throw new Error(x && x.name === 'AbortError' ? 'Máy chủ phản hồi quá lâu. Vui lòng bấm lại.' : 'Chưa kết nối được máy chủ. Kiểm tra mạng rồi bấm lại.');
      });
  }

  /** Chạy một nút: khóa nút trong lúc chờ, lỗi thì mở lại để bấm lần nữa */
  function chay(nut, viec, xong) {
    if (nut && nut.disabled) return;
    var chu = nut ? nut.textContent : '';
    if (nut) { nut.disabled = true; nut.textContent = 'Đang xử lý…'; }
    var tra = function () { if (nut && nut.isConnected) { nut.disabled = false; nut.textContent = chu; } };
    return viec().then(function (k) { tra(); xong(k); }, function (x) { tra(); if (S.phien || x.ma !== 'HET_HAN') loiHop(x.message); });
  }

  var henTin;
  function tin(cau, xau, nut, viec) {
    clearTimeout(henTin);
    khungTin.innerHTML = '<div class="tin' + (xau ? ' xau' : '') + '"><span>' + e(cau) + '</span>' + (nut ? '<button type="button">' + e(nut) + '</button>' : '') + '</div>';
    if (nut) khungTin.querySelector('button').onclick = function () { khungTin.innerHTML = ''; viec(); };
    henTin = setTimeout(function () { khungTin.innerHTML = ''; }, nut ? 7000 : xau ? 6000 : 3000);
  }
  // Đang mở hộp thoại thì báo lỗi ngay trong hộp, không thì báo ở dưới màn hình
  function loiHop(cau) { var b = hop.querySelector('.bao') || (!S.phien && app.querySelector('.bao')); if (b) { b.textContent = cau; b.hidden = false; } else tin(cau, true); }

  /** Tải dữ liệu; hiện bản cũ trước cho nhanh rồi thay bằng bản mới */
  function tai(im) {
    if (!S.phien) return Promise.resolve();
    var lan = ++lanTai, vai = S.phien.vai, the = S.phien.the; S.dang = true; if (!im) ve(); else nutTai();
    return goi(vai === 'gv' ? 'taiGV' : 'taiHS', vai === 'gv' ? { tuan: S.tuan } : {}).then(function (k) {
      if (lan !== lanTai || !S.phien || S.phien.the !== the) return;
      S.dang = false; S.loi = ''; S.dl = k; if (vai === 'gv') S.tuan = k.tuan;
      cat('dl', k, S.phien.lau); ve();
    }, function (x) {
      if (lan !== lanTai || !S.phien || S.phien.the !== the) return;
      S.dang = false;
      if (x.ma === 'PHAI_DOI') { S.phien.phaiDoi = true; veDoi(); return; }
      if (S.dl) { if (S.dl.tuan) S.tuan = S.dl.tuan; ve(); tin(x.message, true, 'Thử lại', function () { tai(true); }); } else { S.loi = x.message; ve(); }
    });
  }
  function nutTai() { var b = app.querySelector('.lam'); if (b) b.classList.toggle('quay', S.dang); }

  /* ---------- Đăng nhập ---------- */
  function veVao() {
    dongHop();
    var gv = S.vai === 'gv', cai = '';
    if (!laApp && laZalo) cai = '<div class="meo"><b>Đang mở trong Zalo hoặc Facebook.</b> Chạm dấu ba chấm ở góc trên bên phải, chọn <b>Mở bằng trình duyệt</b> để cài được app.</div>';
    else if (!laApp && laIOS) cai = '<div class="meo"><b>Cài app lên iPhone:</b> trong Safari, chạm nút <b>Chia sẻ</b> (hoặc dấu ba chấm rồi Chia sẻ), chọn <b>Thêm vào MH chính</b>, chạm <b>Thêm</b>.</div>';
    else if (!laApp && moiCai) cai = '<button type="button" class="nut nhat" data-a="cai">Cài app lên máy này</button>';
    app.innerHTML = '<div class="vao"><header><img src="icon-192.png" alt="" width="100" height="100"><h1>Tin Trí Đức</h1><p>Trường TH, THCS &amp; THPT Trí Đức</p></header>' +
      '<form id="fvao" novalidate><div class="doi"><button type="button" data-a="vai" data-v="hs" aria-pressed="' + !gv + '">Học sinh</button><button type="button" data-a="vai" data-v="gv" aria-pressed="' + gv + '">Giáo viên</button></div>' +
      '<p class="bao" role="alert"' + (S.loi ? '' : ' hidden') + '>' + e(S.loi) + '</p>' +
      '<label class="o">' + (gv ? 'Mã giáo viên' : 'Mã học sinh') + '<input id="ma" name="username" autocomplete="username" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="40"></label>' +
      '<label class="o">' + (gv ? 'Mật khẩu' : 'Mã PIN 4 số') + '<input id="pin" name="password" type="password" autocomplete="current-password"' + (gv ? ' maxlength="60"' : ' inputmode="numeric" maxlength="4"') + '></label>' +
      '<label class="tick"><input type="checkbox" id="lau"' + (laApp || laDT ? ' checked' : '') + '>Giữ đăng nhập trên máy này</label>' +
      '<button class="nut do rong" type="submit">Vào app</button>' + cai + '</form>' +
      '<footer class="phu">' + (gv ? 'Quên mật khẩu: liên hệ thầy Hưng.' : 'Quên PIN: nhờ giáo viên Tin học cấp lại.') + '<br>Made by MrHung</footer></div>';
    S.loi = '';
    $('fvao').onsubmit = function (v) {
      v.preventDefault();
      var ma = $('ma').value.trim(), pin = $('pin').value.trim(), lau = $('lau').checked;
      if (!ma || !pin) { loiHop('Vui lòng nhập đủ mã và ' + (gv ? 'mật khẩu.' : 'PIN.')); return; }
      chay(this.querySelector('[type=submit]'), function () { return goi('dangNhap', { vai: S.vai, ma: ma, pin: pin }); }, function (k) {
        k.lau = lau; vaoPhien(k); if (k.phaiDoi) veDoi(pin); else { S.dl = null; tai(); }
      });
    };
  }
  function vaoPhien(k) { S.phien = k; S.vai = k.vai; S.trang = k.vai === 'gv' ? 'nay' : 'bai'; S.loi = ''; cat('phien', k, k.lau); }
  function thoat() { lanTai++; xoaMay(); var v = S.vai; S = { vai: v, trang: '', phien: null, dl: null, dang: false, loi: '', lop: '', chon: '', gan: [], diem: 8, nd: '', loc: 'tat', lopKQ: '', tim: '', phong: 0, tuan: '' }; dongHop(); }

  /** Màn hình bắt buộc đổi mã ở lần đăng nhập đầu */
  function veDoi(cu) {
    var gv = S.phien.vai === 'gv';
    app.innerHTML = '<div class="vao"><header><h1>Đặt ' + (gv ? 'mật khẩu' : 'mã PIN') + ' riêng</h1><p>Chào ' + e(S.phien.goi) + '. Đây là lần đăng nhập đầu tiên.</p></header>' + formDoi(gv, cu === undefined) +
      '<footer><button type="button" class="nut nhat" data-a="thoat">Quay lại đăng nhập</button></footer></div>';
    ganDoi(cu);
  }
  function formDoi(gv, hoiCu) {
    var kieu = gv ? 'type="password" maxlength="60"' : 'type="password" inputmode="numeric" maxlength="4"', t = gv ? 'mật khẩu' : 'PIN';
    return '<form id="fdoi" novalidate style="display:flex;flex-direction:column;gap:14px"><p class="bao" role="alert" hidden></p>' +
      (hoiCu ? '<label class="o">' + hoa(t) + ' hiện tại<input id="dcu" ' + kieu + ' autocomplete="current-password"></label>' : '') +
      '<label class="o">' + hoa(t) + ' mới (' + (gv ? 'ít nhất 8 ký tự' : '4 chữ số') + ')<input id="dmoi" ' + kieu + ' autocomplete="new-password"></label>' +
      '<label class="o">Nhập lại ' + t + ' mới<input id="dlai" ' + kieu + ' autocomplete="new-password"></label><button class="nut do rong" type="submit">Lưu ' + t + ' mới</button></form>';
  }
  function ganDoi(cu) {
    $('fdoi').onsubmit = function (v) {
      v.preventDefault();
      var gv = S.phien.vai === 'gv', c = cu === undefined ? $('dcu').value.trim() : cu, m = $('dmoi').value.trim();
      var bao = this.querySelector('.bao'), het = function (s) { bao.textContent = s; bao.hidden = false; };
      if (!c) return het('Vui lòng nhập mã hiện tại.');
      if (gv ? m.length < 8 : !/^\d{4}$/.test(m)) return het(gv ? 'Mật khẩu mới cần ít nhất 8 ký tự.' : 'PIN mới phải gồm đúng 4 chữ số.');
      if (m !== $('dlai').value.trim()) return het('Hai lần nhập chưa giống nhau.');
      var nut = this.querySelector('[type=submit]'), dau = S.phien.phaiDoi, lau = S.phien.lau;
      nut.disabled = true; nut.textContent = 'Đang lưu…';
      goi('doiMa', { cu: c, moi: m }).then(function (k) {
        k.lau = lau; var tr = S.trang; vaoPhien(k); dongHop();
        if (dau) { S.dl = null; tai(); } else { S.trang = tr; ve(); }
        tin('Đã đổi ' + (gv ? 'mật khẩu.' : 'mã PIN.'));
      }, function (x) { if (nut.isConnected) { nut.disabled = false; nut.textContent = 'Lưu lại'; het(x.message); } });
    };
  }

  /* ---------- Khung chung ---------- */
  var MENU = {
    gv: [['nay', 'Hôm nay', 'nha'], ['lop', 'Lớp học', 'nhom'], ['kq', 'Kết quả', 'cot'], ['phong', 'Phòng tin', 'may'], ['web', 'Kho web', 'o']],
    hs: [['bai', 'Bài tập', 'ds'], ['diem', 'Điểm', 'cot'], ['hoc', 'Học và chơi', 'game'], ['toi', 'Cá nhân', 'nguoi']]
  };
  function ve() {
    if (!S.phien) return veVao();
    var D = S.dl, p = S.phien, cu = app.querySelector('.than'), giuCuon = cu && cu.dataset.t === S.trang ? cu.scrollTop : 0;
    var dau = { nay: [D ? tenThu(thu(D.homNay)) + ', ' + ngayVN(D.homNay) : 'Tổ Tin học', 'Chào ' + p.goi], lop: ['Gọi tên và chấm điểm miệng', 'Lớp học'], kq: ['Điểm miệng và điểm từ các web', 'Kết quả học sinh'], phong: ['Lịch mượn và thiết bị', 'Phòng tin'], web: ['Mở web, mã QR và giao bài', 'Kho web'],
      bai: ['Lớp ' + p.lop, 'Chào ' + p.ten.split(/\s+/).slice(-2).join(' ')], diem: ['Lớp ' + p.lop, 'Điểm của em'], hoc: ['Chọn một mục để bắt đầu', 'Học và chơi'], toi: ['Tài khoản học sinh', 'Cá nhân'] }[S.trang];
    var than;
    if (!D) than = S.dang ? '<p class="cho" style="padding-top:18vh">Đang tải dữ liệu… Lần đầu có thể mất vài giây.</p>' : '<p class="bao">' + e(S.loi || 'Chưa tải được dữ liệu.') + '</p><button type="button" class="nut" data-a="tai">Thử lại</button><button type="button" class="nut nhat" data-a="thoat">Đăng xuất</button>';
    else than = TRANG[S.trang](D) + '<p class="cuoi">Made by MrHung</p>';
    app.innerHTML = '<div class="khung"><header class="dau"><div><p>' + e(dau[0]) + '</p><h1>' + e(dau[1]) + '</h1></div>' +
      '<button type="button" class="lam' + (S.dang ? ' quay' : '') + '" data-a="tai" aria-label="Tải lại dữ liệu">' + hinh('tai') + '</button>' +
      (p.vai === 'gv' ? '<button type="button" data-a="taikhoan" aria-label="Tài khoản">' + e(tat(p.goi)) + '</button>' : '') + '</header>' +
      '<main class="than" data-t="' + S.trang + '"><div class="cot">' + than + '</div></main>' +
      '<nav class="menu" aria-label="Menu chính">' + MENU[p.vai].map(function (m) { return '<button type="button" data-a="trang" data-v="' + m[0] + '"' + (m[0] === S.trang ? ' aria-current="page"' : '') + '>' + hinh(m[2]) + '<span>' + m[1] + '</span></button>'; }).join('') + '</nav></div>';
    if (giuCuon) app.querySelector('.than').scrollTop = giuCuon;
    var t = $('tim'); if (t) t.oninput = function () { S.tim = t.value; $('dskq').innerHTML = dsKQ(D); };
    var n = $('nd'); if (n) n.oninput = function () { S.nd = n.value; };
    ['chonlop', 'chonkq'].forEach(function (id) { var x = $(id); if (x) x.onchange = function () { if (id === 'chonlop') { S.lop = x.value; S.chon = ''; S.gan = []; S.diem = 8; } else S.lopKQ = x.value; ve(); }; });
  }

  /* ---------- Các trang của giáo viên ---------- */
  /** Gộp các tiết liền nhau của cùng lớp, cùng phòng: tiết 1, 2 thành "Tiết 1–2" */
  function lichNgay(D, th) {
    var kq = [];
    D.tkb.filter(function (x) { return x.gv === S.phien.ma && x.thu === th; }).sort(function (a, b) { return a.tiet - b.tiet; }).forEach(function (x) {
      var c = kq[kq.length - 1];
      if (c && c.lop === x.lop && c.phong === x.phong && c.den === x.tiet - 1) c.den = x.tiet; else kq.push({ tu: x.tiet, den: x.tiet, lop: x.lop, phong: x.phong, bai: x.bai });
    });
    return kq;
  }
  function lopToi(D) { var t = D.lop.filter(function (l) { return l.toi; }); return (t.length ? t : D.lop).map(function (l) { return l.ten; }); }
  function chonLop(id, D, dang, them) {
    var a = D.lop.filter(function (l) { return l.toi; }), b = D.lop.filter(function (l) { return !l.toi; });
    var o = function (l) { return '<option' + (l.ten === dang ? ' selected' : '') + ' value="' + e(l.ten) + '">Lớp ' + e(l.ten) + '</option>'; };
    return '<label class="o">Lớp<select id="' + id + '">' + (them || '') + (a.length ? '<optgroup label="Lớp tôi dạy">' + a.map(o).join('') + '</optgroup>' : '') + (b.length ? '<optgroup label="Lớp khác">' + b.map(o).join('') + '</optgroup>' : '') + '</select></label>';
  }

  var TRANG = {
    nay: function (D) {
      var th = thu(D.homNay), l = lichNgay(D, th), n = l.reduce(function (a, x) { return a + x.den - x.tu + 1; }, 0), ke = null;
      for (var i = 1; i <= 7 && !l.length && !ke; i++) { var g = cong(D.homNay, i), x = lichNgay(D, thu(g)); if (x.length) ke = { g: g, l: x }; }
      var cua = lopToi(D), low = D.hs.filter(function (h) { return cua.indexOf(h.lop) >= 0 && h.d !== null && h.d < 7; }).length;
      var muon = D.muon.filter(function (m) { return m.ngay === D.homNay; }).length, bai = D.bai.filter(function (b) { return b.gv === S.phien.ma; }).length;
      var hang = function (x) { return '<div class="tiet"><b>Tiết ' + x.tu + (x.den > x.tu ? '–' + x.den : '') + '</b><span><b style="color:inherit">' + e(x.lop) + '</b>' + (x.bai ? '<br><small>' + e(x.bai) + '</small>' : '') + '</span><small>' + e(x.phong) + '</small></div>'; };
      return '<section class="noibat"><div class="tren"><div class="so">' + n + '</div><div><b class="to">' + (n ? 'tiết dạy hôm nay' : 'tiết hôm nay, ngày trống') + '</b>' + (n ? 'Bắt đầu từ tiết ' + l[0].tu + ', lớp ' + e(l[0].lop) : ke ? 'Buổi dạy kế tiếp: ' + tenThu(thu(ke.g)) + ', ' + ngayNgan(ke.g) : 'Chưa có lịch trong trang TKB') + '</div></div>' +
        '<div class="hang"><button type="button" class="nut trang" data-a="trang" data-v="lop">Gọi tên trả bài</button><button type="button" class="nut toi" data-a="trang" data-v="web">Mở bài cho lớp</button></div></section>' +
        (l.length || ke ? '<section class="muc"><h2>' + (l.length ? 'Lịch dạy hôm nay' : 'Lịch ' + tenThu(thu(ke.g)) + ', ' + ngayNgan(ke.g)) + '</h2>' + (l.length ? l : ke.l).map(hang).join('') + '</section>' : '') +
        '<section class="muc"><h2>Việc cần xem</h2>' + [[low, 'học sinh lớp tôi có điểm gần nhất dưới 7', 'kq', 'duoi7'], [bai, 'bài tôi đang giao cho lớp', 'web', ''], [D.hong.length, 'máy hoặc thiết bị đang hỏng', 'phong', ''], [muon, 'lượt mượn phòng hôm nay', 'phong', '']]
          .map(function (v) { return '<button type="button" class="viec" data-a="trang" data-v="' + v[2] + '" data-loc="' + v[3] + '"><b>' + v[0] + '</b><span>' + v[1] + '</span></button>'; }).join('') + '</section>';
    },

    lop: function (D) {
      if (!D.lop.length) return '<p class="trong">Chưa có học sinh. Thầy cô nhập danh sách ở trang HocSinh của Google Sheet.</p>';
      if (!D.lop.some(function (l) { return l.ten === S.lop; })) { S.lop = lopToi(D)[0]; S.chon = ''; }
      var hs = D.hs.filter(function (h) { return h.lop === S.lop; }), c = hs.filter(function (h) { return h.ma === S.chon; })[0];
      return chonLop('chonlop', D, S.lop) + '<section class="goi"><p class="phu">' + (c ? 'Mời em lên trả bài' : 'Bấm gọi ngẫu nhiên hoặc chọn tên bên dưới') + '</p><div class="ten" id="tengoi">' + (c ? e(c.ten) : '?') + '</div>' +
        '<div class="diem"><button type="button" data-a="bot" aria-label="Giảm nửa điểm">−</button><output id="diemso">' + so(S.diem) + '</output><button type="button" data-a="them" aria-label="Tăng nửa điểm">+</button></div>' +
        '<input id="nd" aria-label="Nội dung trả bài" placeholder="Nội dung trả bài (có thể bỏ trống)" maxlength="100" style="max-width:460px" value="' + e(S.nd) + '">' +
        '<div class="hang"><button type="button" class="nut" data-a="ngaunhien">Gọi ngẫu nhiên</button><button type="button" class="nut do" data-a="luu"' + (c ? '' : ' disabled') + '>Lưu điểm</button></div></section>' +
        '<section class="muc"><h2>Điểm miệng gần nhất, lớp ' + e(S.lop) + ' (' + hs.length + ' em)</h2><div class="ds">' + hs.map(function (h) { return '<button type="button" class="dong" data-a="chon" data-v="' + e(h.ma) + '" aria-pressed="' + (h.ma === S.chon) + '"><span><b>' + e(h.ten) + '</b></span>' + oDiem(h.m) + '</button>'; }).join('') + '</div></section>';
    },

    kq: function (D) {
      if (!D.lop.length) return '<p class="trong">Chưa có học sinh. Thầy cô nhập danh sách ở trang HocSinh của Google Sheet.</p>';
      if (S.lopKQ !== '*' && S.lopKQ !== 'toi' && !D.lop.some(function (l) { return l.ten === S.lopKQ; })) S.lopKQ = 'toi';
      var hs = hsKQ(D), co = hs.filter(function (h) { return h.d !== null; }), tb = co.length ? Math.round(co.reduce(function (a, h) { return a + h.tb; }, 0) / co.length * 10) / 10 : null;
      var dem = { tat: hs.length, duoi7: hs.filter(LOC.duoi7).length, giam: hs.filter(LOC.giam).length, thieu: hs.filter(LOC.thieu).length };
      return chonLop('chonkq', D, S.lopKQ, '<option value="toi"' + (S.lopKQ === 'toi' ? ' selected' : '') + '>Tất cả lớp tôi dạy</option><option value="*"' + (S.lopKQ === '*' ? ' selected' : '') + '>Toàn bộ các lớp</option>') +
        '<section class="ba"><div><b>' + so(tb) + '</b>Điểm trung bình</div><div><b>' + co.length + '/' + hs.length + '</b>Em đã có điểm</div><div><b>' + dem.duoi7 + '</b>Điểm gần nhất dưới 7</div></section>' +
        '<div class="loc">' + [['tat', 'Tất cả'], ['duoi7', 'Dưới 7'], ['giam', 'Giảm điểm'], ['thieu', 'Còn thiếu bài']].map(function (f) { return '<button type="button" data-a="loc" data-v="' + f[0] + '" aria-pressed="' + (S.loc === f[0]) + '">' + f[1] + ' (' + dem[f[0]] + ')</button>'; }).join('') + '</div>' +
        '<input id="tim" type="search" aria-label="Tìm học sinh" placeholder="Tìm tên hoặc mã học sinh" value="' + e(S.tim) + '"><div class="ds" id="dskq">' + dsKQ(D) + '</div>';
    },

    phong: function (D) {
      var ph = D.caiDat.phong; if (S.phong >= ph.length) S.phong = 0;
      var P = ph[S.phong], ng = [0, 1, 2, 3, 4, 5].map(function (i) { return cong(D.tuan, i); });
      var o = '<b></b>' + ng.map(function (g) { return '<b class="' + (g === D.homNay ? 'nay' : '') + '">T' + thu(g) + '<small>' + ngayNgan(g) + '</small></b>'; }).join('');
      for (var t = 1; t <= D.caiDat.soTiet; t++) {
        o += '<b>' + t + '</b>';
        ng.forEach(function (g) {
          var th = thu(g), hoc = D.tkb.filter(function (x) { return x.thu === th && x.tiet === t && x.phong === P; })[0], m = D.muon.filter(function (x) { return x.ngay === g && x.tiet === t && x.phong === P; })[0];
          var ten = 'Tiết ' + t + ', ' + tenThu(th) + ' ' + ngayNgan(g);
          if (m) o += '<button type="button" class="dk" data-a="xemmuon" data-v="' + e(m.ma) + '" aria-label="' + e(ten + ': ' + m.ai + ' đã đăng ký') + '">' + e(m.ai) + '</button>';
          else if (hoc) o += '<div class="hoc" title="' + e(ten) + '">' + e(hoc.lop) + '</div>';
          else if (th === 7 && t >= D.caiDat.t7Nghi) o += '<div class="nghi">Nghỉ</div>';
          else if (g < D.homNay) o += '<div class="nghi">–</div>';
          else o += '<button type="button" class="con" data-a="muon" data-ngay="' + g + '" data-tiet="' + t + '" aria-label="' + e(ten + ': còn trống') + '">Trống</button>';
        });
      }
      var hong = D.hong.filter(function (h) { return h.phong === P; }), may = {}; hong.forEach(function (h) { may[h.may] = 1; });
      var tong = D.caiDat.soMay[S.phong] || 0, tot = Math.max(0, tong - Object.keys(may).length);
      return '<div class="doi">' + ph.map(function (x, i) { return '<button type="button" data-a="phong" data-v="' + i + '" aria-pressed="' + (i === S.phong) + '">' + e(x) + '</button>'; }).join('') + '</div>' +
        '<section class="muc"><div class="tuan"><button type="button" class="nut nhat nho" data-a="tuan" data-v="-7" aria-label="Tuần trước">‹</button><h2>' + ngayNgan(D.tuan) + ' – ' + ngayVN(cong(D.tuan, 5)) + '</h2><button type="button" class="nut nhat nho" data-a="tuan" data-v="7" aria-label="Tuần sau">›</button></div>' +
        '<p class="phu">Chạm ô “Trống” để đăng ký mượn. Chạm ô đỏ để xem hoặc hủy.</p><div class="lich">' + o + '</div></section>' +
        '<section class="muc"><h2>Thiết bị ' + e(P) + '</h2><div class="may"><b>' + tot + '/' + tong + '</b><div>máy không có báo hỏng<div class="thanh"><i style="width:' + (tong ? Math.round(tot / tong * 100) : 0) + '%"></i></div></div></div>' +
        hong.map(function (h) { return '<div class="hu"><div><b>Máy ' + e(h.may) + '</b><br>' + e(h.nd) + '<br><small>' + e(h.ai) + ' báo ngày ' + ngayVN(h.ngay) + '</small></div><button type="button" class="nut vien nho" data-a="dasua" data-v="' + e(h.ma) + '">Đã sửa</button></div>'; }).join('') +
        '<button type="button" class="nut nhat" data-a="baohong">Báo máy hỏng</button></section>';
    },

    web: function (D) {
      return '<section class="web">' + D.web.map(function (w, i) {
        return '<div class="w"><div class="tren"><span class="hinh" style="background:' + e(w.mau) + '">' + hinh(w.hinh) + '</span><div><b>' + e(w.ten) + '</b><small>' + e(w.mota) + (w.cho === 'gv' ? ' (chỉ giáo viên thấy)' : '') + '</small></div></div>' +
          (w.link ? '<div class="hang"><a class="nut nho" href="' + e(w.link) + '" target="_blank" rel="noopener">Mở</a><button type="button" class="nut vien nho" data-a="qr" data-v="' + i + '">Mã QR</button><button type="button" class="nut vien nho" data-a="giao" data-v="' + i + '">Giao bài</button></div>' : '<small>Chưa có link. Dán link vào trang KhoWeb của Google Sheet.</small>') + '</div>';
      }).join('') + '</section><section class="muc"><h2>Bài đang giao</h2>' + (D.bai.length ? D.bai.map(function (b) {
        var tre = b.han && b.han < D.homNay;
        return '<div class="bai"><div><b>' + e(b.ten) + '</b><small>' + e(b.lop) + ' · ' + (b.han ? '<span class="' + (tre ? 'tre' : '') + '">' + (tre ? 'Đã qua hạn ' : 'Hạn ') + ngayVN(b.han) + '</span>' : 'Không hạn') + ' · ' + e(D.tenGV[b.gv] || b.gv) + '</small></div>' +
          '<div class="may"><b style="font-size:20px">' + b.xong + '/' + b.tong + '</b><div><small>em đã xong</small><div class="thanh"><i style="width:' + (b.tong ? Math.round(b.xong / b.tong * 100) : 0) + '%"></i></div></div>' + (b.toi ? '<button type="button" class="nut hong nho" data-a="dongbai" data-v="' + e(b.ma) + '">Đóng bài</button>' : '') + '</div></div>';
      }).join('') : '<p class="trong">Chưa giao bài nào.</p>') + '<button type="button" class="nut nhat" data-a="giao" data-v="-1">Giao bài khác</button></section>';
    },

    /* ---------- Các trang của học sinh ---------- */
    bai: function (D) {
      var con = D.bai.filter(function (b) { return !b.xong; });
      return '<section class="noibat"><div class="tren"><div class="so">' + con.length + '</div><div><b class="to">' + (con.length ? 'bài cần làm' : 'bài còn lại, em làm tốt lắm') + '</b>' + (con.length && con[0].han ? 'Hạn gần nhất: ' + tenThu(thu(con[0].han)) + ', ' + ngayNgan(con[0].han) : con.length ? '' : 'Em có thể ôn thêm ở mục Học và chơi') + '</div></div></section>' +
        '<section class="muc"><h2>Danh sách bài</h2>' + (D.bai.length ? D.bai.map(function (b) {
          var tre = !b.xong && b.han && b.han < D.homNay;
          return '<div class="bai' + (b.xong ? ' xong' : '') + '"><div><b>' + e(b.ten) + '</b><small class="' + (tre ? 'tre' : '') + '">' + (b.xong ? 'Đã xong' : b.han ? (tre ? 'Quá hạn ' : 'Hạn ') + ngayVN(b.han) : 'Không giới hạn thời gian') + '</small></div>' +
            '<div class="hang">' + (b.link ? '<a class="nut nho' + (b.xong ? ' nhat' : '') + '" href="' + e(b.link) + '" target="_blank" rel="noopener">' + (b.xong ? 'Xem lại' : 'Làm bài') + '</a>' : '') + (b.xong ? '' : '<button type="button" class="nut vien nho" data-a="xong" data-v="' + e(b.ma) + '">Em đã làm xong</button>') + '</div></div>';
        }).join('') : '<p class="trong">Thầy cô chưa giao bài nào cho lớp em.</p>') + '</section>';
    },
    diem: function (D) {
      if (!D.diem.length) return '<p class="trong">Em chưa có điểm nào. Điểm sẽ hiện ở đây sau khi thầy cô chấm.</p>';
      var yeu = D.diem.filter(function (x) { return x.d < 7; })[0];
      return '<section class="tb"><div class="tren"><b>' + so(D.tb) + '</b><div>Điểm trung bình<br><small>Tính từ ' + D.soDiem + ' cột điểm</small></div></div>' + (D.thang.length > 1 ? '<div class="bieu">' + D.thang.map(function (t) { return '<div><b>' + so(t.d) + '</b><i style="height:' + Math.max(3, Math.round(t.d * 9.5)) + 'px"></i>Tháng ' + Number(t.k.slice(5)) + '</div>'; }).join('') + '</div>' : '') + '</section>' +
        '<section class="muc"><h2>Điểm gần đây</h2><div class="ds">' + D.diem.map(dongDiem).join('') + '</div></section>' + (yeu ? '<p class="meo"><b>Nên ôn thêm:</b> ' + e(yeu.ten) + ', em được ' + so(yeu.d) + ' điểm.</p>' : '');
    },
    hoc: function (D) {
      return '<div class="o2">' + D.web.map(function (w) {
        var r = hinh(w.hinh) + '<span><b>' + e(w.ten) + '</b><span>' + e(w.link ? w.mota : 'Sắp mở') + '</span></span>';
        return w.link ? '<a style="background:' + e(w.mau) + '" href="' + e(w.link) + '" target="_blank" rel="noopener">' + r + '</a>' : '<div style="background:#52657a">' + r + '</div>';
      }).join('') + '</div>' + (D.web.length ? '' : '<p class="trong">Chưa có web nào.</p>');
    },
    toi: function (D) {
      var x = D.bai.filter(function (b) { return b.xong; }).length;
      return '<section class="toi"><div class="ava">' + e(tat(D.ten)) + '</div><b style="font-size:24px;font-weight:800;line-height:1.25">' + e(D.ten) + '</b><span class="phu">Lớp ' + e(D.lop) + (D.namHoc ? ', năm học ' + e(D.namHoc) : '') + '</span></section>' +
        '<section><div class="cap"><span>Mã học sinh</span><b>' + e(S.phien.ma) + '</b></div><div class="cap"><span>Bài đã xong</span><b>' + x + '/' + D.bai.length + '</b></div><div class="cap"><span>Điểm trung bình</span><b>' + so(D.tb) + '</b></div></section>' +
        '<button type="button" class="nut vien" data-a="doima">Đổi mã PIN</button><button type="button" class="nut hong" data-a="thoat">Đăng xuất</button><p class="cuoi">Em chỉ xem được điểm của chính mình.</p>';
    }
  };

  var LOC = { tat: function () { return true; }, duoi7: function (h) { return h.d !== null && h.d < 7; }, giam: function (h) { return h.gan !== null && h.gan < 0; }, thieu: function (h) { return h.thieu > 0; } };
  function hsKQ(D) { var t = S.lopKQ === '*' ? null : S.lopKQ === 'toi' ? lopToi(D) : [S.lopKQ]; return D.hs.filter(function (h) { return !t || t.indexOf(h.lop) >= 0; }); }
  function dsKQ(D) {
    var q = S.tim.normalize('NFC').toLowerCase().trim();
    var ds = hsKQ(D).filter(LOC[S.loc]).filter(function (h) { return !q || h.ten.normalize('NFC').toLowerCase().indexOf(q) >= 0 || h.ma.toLowerCase().indexOf(q) >= 0; });
    if (!ds.length) return '<p class="trong">Không có học sinh nào trong mục này.</p>';
    // Danh sách quá dài làm điện thoại chậm nên chỉ hiện 200 em đầu
    return ds.slice(0, 200).map(function (h) {
      return '<button type="button" class="dong" data-a="hs" data-v="' + e(h.ma) + '"><span><b>' + e(h.ten) + '</b><small>' + e(h.lop) + (h.tb !== null ? ', TB ' + so(h.tb) : '') + (h.thieu ? ', thiếu ' + h.thieu + ' bài' : '') + '</small></span>' +
        (h.gan ? '<span class="' + (h.gan < 0 ? 'giam' : 'tang') + '">' + (h.gan < 0 ? '−' : '+') + so(Math.abs(h.gan)) + '</span>' : '') + oDiem(h.d) + '</button>';
    }).join('') + (ds.length > 200 ? '<p class="trong">Còn ' + (ds.length - 200) + ' em. Thầy cô chọn lớp hoặc tìm tên để xem tiếp.</p>' : '');
  }
  function dongDiem(x) { return '<div class="dong"><span><b>' + e(x.ten) + '</b><small>' + e(x.loai) + (x.n ? ', ' + e(x.n) : '') + '</small></span>' + oDiem(x.d) + (x.id ? '<button type="button" class="nut hong nho" data-a="xoadiem" data-v="' + e(x.id) + '">Xóa</button>' : '') + '</div>'; }

  /* ---------- Hộp thoại ---------- */
  var truocHop = null;
  function moHop(tieuDe, html, cuoi) {
    if (!hop.innerHTML) truocHop = document.activeElement;
    khungTin.innerHTML = ''; // thông báo cũ không được che nút trong hộp thoại
    hop.innerHTML = '<div class="phu-kin" data-nen="1"><div class="hop" role="dialog" aria-modal="true" aria-labelledby="hoptd"><h2 id="hoptd" tabindex="-1">' + e(tieuDe) + '</h2>' + html + (cuoi === false ? '' : '<button type="button" class="nut nhat" data-a="dong">Đóng</button>') + '</div></div>';
    $('hoptd').focus();
  }
  function dongHop() { if (!hop.innerHTML) return; hop.innerHTML = ''; if (truocHop && truocHop.isConnected) truocHop.focus(); truocHop = null; }
  function veQR(link) {
    var q = qrcode(0, 'M'); q.addData(link); q.make();
    var n = q.getModuleCount(), d = '';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (q.isDark(y, x)) d += 'M' + (x + 4) + ' ' + (y + 4) + 'h1v1h-1z';
    return '<svg class="qr" viewBox="0 0 ' + (n + 8) + ' ' + (n + 8) + '" shape-rendering="crispEdges" role="img" aria-label="Mã QR"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '"/></svg>';
  }
  function ganForm(id, viec, xong) { $(id).onsubmit = function (v) { v.preventDefault(); chay(this.querySelector('[type=submit]'), viec, xong); }; }
  var BAO = '<p class="bao" role="alert" hidden></p>', FORM = ' novalidate style="display:flex;flex-direction:column;gap:14px"';

  function moHS(ma) {
    var h = S.dl.hs.filter(function (x) { return x.ma === ma; })[0]; if (!h) return;
    moHop(h.ten, '<p class="phu">Lớp ' + e(h.lop) + ', mã ' + e(h.ma) + '</p><div id="cths"><p class="trong">Đang tải…</p></div>');
    goi('chiTietHS', { ma: ma }).then(function (k) {
      var c = $('cths'); if (!c || !S.phien) return; c.dataset.ma = ma;
      c.innerHTML = BAO + '<div class="muc" style="gap:14px"><div class="cap"><span>Điểm trung bình</span>' + oDiem(k.tb) + '</div>' + (k.thieu.length ? '<div class="meo"><b>Còn thiếu ' + k.thieu.length + ' bài:</b> ' + k.thieu.map(function (b) { return e(b.ten) + (b.han ? ' (hạn ' + ngayNgan(b.han) + ')' : ''); }).join('; ') + '</div>' : '') +
        '<div>' + (k.diem.map(dongDiem).join('') || '<p class="trong">Em chưa có điểm nào.</p>') + '</div><div class="cap"><span>' + e(k.pin) + '</span><button type="button" class="nut vien nho" data-a="hoipin" data-v="' + e(ma) + '">Cấp lại PIN</button></div></div>';
    }, function (x) { var c = $('cths'); if (c) c.innerHTML = '<p class="bao">' + e(x.message) + '</p><button type="button" class="nut" data-a="hs" data-v="' + e(ma) + '" style="margin-top:12px">Thử lại</button>'; });
  }

  /* ---------- Xử lý nút bấm ---------- */
  var BAM = {
    vai: function (b) { S.vai = b.dataset.v; S.loi = ''; veVao(); },
    cai: function () { if (moiCai) { moiCai.prompt(); moiCai = null; } },
    thoat: function () { thoat(); veVao(); },
    tai: function () { S.loi = ''; tai(!!S.dl); },
    trang: function (b) { S.trang = b.dataset.v; if (b.dataset.loc) { S.loc = b.dataset.loc; S.lopKQ = 'toi'; S.tim = ''; } ve(); },
    dong: dongHop,
    taikhoan: function () {
      moHop(hoa(S.phien.goi), '<div class="cap"><span>Mã giáo viên</span><b>' + e(S.phien.ma) + '</b></div><div class="cap"><span>Quyền</span><b>' + (S.dl && S.dl.qt ? 'Quản trị' : 'Giáo viên') + '</b></div><button type="button" class="nut" data-a="qrapp">Mã QR để học sinh cài app</button><button type="button" class="nut vien" data-a="doima">Đổi mật khẩu</button><button type="button" class="nut hong" data-a="thoat">Đăng xuất</button><p class="cuoi">Phiên bản ' + PB + '. Made by MrHung</p>');
    },
    qrapp: function () { var l = location.origin + location.pathname.replace(/index\.html$/, ''); moHop('Quét để mở app', veQR(l) + '<p style="text-align:center;overflow-wrap:anywhere">' + e(l) + '</p>'); },
    doima: function () { var gv = S.phien.vai === 'gv'; moHop('Đổi ' + (gv ? 'mật khẩu' : 'mã PIN'), formDoi(gv, true)); ganDoi(); },

    chon: function (b) { S.chon = b.dataset.v; S.diem = 8; ve(); app.querySelector('.than').scrollTop = 0; },
    bot: function () { S.diem = Math.max(0, S.diem - 0.5); $('diemso').textContent = so(S.diem); },
    them: function () { S.diem = Math.min(10, S.diem + 0.5); $('diemso').textContent = so(S.diem); },
    ngaunhien: function () {
      // Không gọi lại em vừa được gọi trong 3 lượt gần nhất; lớp ít hơn 4 em thì nới ra
      var hs = S.dl.hs.filter(function (h) { return h.lop === S.lop; }).map(function (h) { return h.ma; }), bo = S.gan.slice(0, Math.min(3, hs.length - 1));
      var con = hs.filter(function (m) { return bo.indexOf(m) < 0; });
      S.chon = con[Math.floor(Math.random() * con.length)]; S.gan = [S.chon].concat(S.gan).slice(0, 3); S.diem = 8; ve();
    },
    luu: function (b) {
      var ma = S.chon, d = S.diem, h = S.dl.hs.filter(function (x) { return x.ma === ma; })[0]; if (!h) return;
      // Mã gửi giữ nguyên khi bấm lại sau lỗi mạng, nhờ đó điểm không bị ghi hai lần
      var dau = ma + '|' + d + '|' + S.nd; if (!S.gui || S.gui.dau !== dau) S.gui = { dau: dau, id: maMoi('D') };
      var gui = S.gui;
      chay(b, function () { return goi('luuDiem', { ma: ma, diem: d, nd: S.nd, id: gui.id }); }, function (k) {
        S.gui = null; h.m = d; if (S.chon === ma) S.chon = ''; if (S.trang === 'lop') ve();
        tin('Đã lưu ' + so(d) + ' điểm cho ' + h.ten + '.', false, 'Hoàn tác', function () { goi('xoaDiem', { id: k.id }).then(function () { tin('Đã xóa điểm vừa lưu.'); tai(true); }, function (x) { tin(x.message, true); }); });
        tai(true);
      });
    },
    loc: function (b) { S.loc = b.dataset.v; ve(); },
    hs: function (b) { moHS(b.dataset.v); },
    xoadiem: function (b) {
      if (b.dataset.chac !== '1') { b.dataset.chac = '1'; b.textContent = 'Chắc chắn xóa?'; return; }
      var ma = $('cths').dataset.ma; chay(b, function () { return goi('xoaDiem', { id: b.dataset.v }); }, function () { moHS(ma); tin('Đã xóa điểm.'); tai(true); });
    },
    hoipin: function (b) {
      if (b.dataset.chac !== '1') { b.dataset.chac = '1'; b.textContent = 'Chắc chắn cấp lại?'; return; }
      chay(b, function () { return goi('capLaiPin', { ma: b.dataset.v }); }, function (k) { moHop('PIN mới của ' + k.ten, '<div class="pin">' + e(k.pin) + '</div><p>Đưa PIN này cho đúng em. Em sẽ phải đổi PIN riêng ở lần đăng nhập tới.</p>'); });
    },

    phong: function (b) { S.phong = +b.dataset.v; ve(); },
    tuan: function (b) { S.tuan = cong(S.dl.tuan, +b.dataset.v); tai(true); },
    muon: function (b) {
      var g = b.dataset.ngay, t = +b.dataset.tiet, P = S.dl.caiDat.phong[S.phong], id = maMoi('M');
      moHop('Mượn ' + P, '<p>' + tenThu(thu(g)) + ', ' + ngayVN(g) + ', tiết ' + t + '</p><form id="fm"' + FORM + '>' + BAO + '<label class="o">Người mượn<input id="mai" maxlength="80" value="' + e(hoa(S.phien.goi)) + '"></label><label class="o">Mục đích<input id="mviec" maxlength="120" list="mds" placeholder="Ví dụ: Thi IELTS"></label><datalist id="mds"><option value="Thi IELTS"><option value="Thi Violympic"><option value="Dạy bù"></datalist><label class="o">Số học sinh<input id="mso" inputmode="numeric" maxlength="3"></label><button type="submit" class="nut do">Đăng ký</button></form>');
      ganForm('fm', function () { return goi('muonPhong', { ngay: g, tiet: t, phong: P, ai: $('mai').value, viec: $('mviec').value, so: $('mso').value, id: id }); }, function () { dongHop(); tin('Đã đăng ký phòng.'); tai(true); });
    },
    xemmuon: function (b) {
      var m = S.dl.muon.filter(function (x) { return x.ma === b.dataset.v; })[0]; if (!m) return;
      moHop(m.phong + ' đã có người mượn', BAO + '<div class="cap"><span>Thời gian</span><b>' + ngayVN(m.ngay) + ', tiết ' + m.tiet + '</b></div><div class="cap"><span>Người mượn</span><b>' + e(m.ai) + '</b></div><div class="cap"><span>Mục đích</span><b>' + e(m.viec) + '</b></div><div class="cap"><span>Số học sinh</span><b>' + e(m.so || '–') + '</b></div>' + (m.toi ? '<button type="button" class="nut hong" data-a="huymuon" data-v="' + e(m.ma) + '">Hủy đăng ký này</button>' : ''));
    },
    huymuon: function (b) { chay(b, function () { return goi('huyMuon', { ma: b.dataset.v }); }, function () { dongHop(); tin('Đã hủy đăng ký.'); tai(true); }); },
    baohong: function () {
      var P = S.dl.caiDat.phong[S.phong], id = maMoi('H');
      moHop('Báo máy hỏng, ' + P, '<form id="fh"' + FORM + '>' + BAO + '<label class="o">Số máy<input id="hmay" maxlength="20" placeholder="Ví dụ: 07"></label><label class="o">Hỏng gì<input id="hnd" maxlength="300" placeholder="Ví dụ: hỏng chuột"></label><button type="submit" class="nut do">Gửi báo hỏng</button></form>');
      ganForm('fh', function () { return goi('baoHong', { phong: P, may: $('hmay').value, nd: $('hnd').value, id: id }); }, function () { dongHop(); tin('Đã ghi nhận máy hỏng.'); tai(true); });
    },
    dasua: function (b) { chay(b, function () { return goi('daSua', { ma: b.dataset.v }); }, function () { tin('Đã đánh dấu sửa xong.'); tai(true); }); },

    qr: function (b) { var w = S.dl.web[+b.dataset.v]; moHop(w.ten, veQR(w.link) + '<p class="phu" style="text-align:center">Học sinh mở Camera và quét mã này.</p>'); },
    giao: function (b) {
      var w = S.dl.web[+b.dataset.v], id = maMoi('B'), cua = lopToi(S.dl);
      moHop('Giao bài', '<form id="fg"' + FORM + '>' + BAO + '<label class="o">Tên bài<input id="gten" maxlength="150" value="' + e(w ? w.ten : '') + '"></label><p class="phu">Muốn app tự tính bài đã xong, đặt tên giống tên bài trong Google Sheet điểm.</p><div class="muc"><b style="font-size:14px;font-weight:600">Giao cho lớp</b><div class="loc">' +
        S.dl.lop.filter(function (l) { return cua.indexOf(l.ten) >= 0; }).concat(S.dl.lop.filter(function (l) { return cua.indexOf(l.ten) < 0; })).map(function (l) { return '<button type="button" class="chip" data-a="chip" data-v="' + e(l.ten) + '" aria-pressed="false">' + e(l.ten) + '</button>'; }).join('') + '</div></div>' +
        '<label class="o">Hạn nộp<input id="ghan" type="date" value="' + cong(S.dl.homNay, 7) + '" min="' + S.dl.homNay + '"></label><label class="o">Link bài<input id="glink" inputmode="url" autocapitalize="off" autocorrect="off" value="' + e(w ? w.link : '') + '" placeholder="https://"></label><button type="submit" class="nut do">Giao bài</button></form>');
      ganForm('fg', function () {
        var l = Array.prototype.map.call(hop.querySelectorAll('.chip[aria-pressed=true]'), function (x) { return x.dataset.v; });
        return goi('giaoBai', { ten: $('gten').value, lop: l.join(', '), han: $('ghan').value, link: $('glink').value, id: id });
      }, function () { dongHop(); tin('Đã giao bài.'); tai(true); });
    },
    chip: function (b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); },
    dongbai: function (b) {
      if (b.dataset.chac !== '1') { b.dataset.chac = '1'; b.textContent = 'Chắc chắn đóng?'; return; }
      chay(b, function () { return goi('dongBai', { ma: b.dataset.v }); }, function () { tin('Đã đóng bài.'); tai(true); });
    },
    xong: function (b) {
      chay(b, function () { return goi('baoXong', { ma: b.dataset.v }); }, function (k) { S.dl.bai.forEach(function (x) { if (x.ma === k.ma) x.xong = true; }); cat('dl', S.dl, S.phien.lau); ve(); tin('Đã ghi nhận em làm xong.'); });
    }
  };
  document.addEventListener('click', function (v) {
    if (v.target.dataset && v.target.dataset.nen) return dongHop();
    var b = v.target.closest && v.target.closest('[data-a]');
    if (b && !b.disabled && BAM[b.dataset.a]) BAM[b.dataset.a](b);
  });
  document.addEventListener('keydown', function (v) {
    if (!hop.innerHTML) return;
    if (v.key === 'Escape') return dongHop();
    // Phím Tab chỉ chạy trong hộp thoại đang mở
    if (v.key === 'Tab') { var ds = hop.querySelectorAll('button:not(:disabled),input,select,a[href]'), a = ds[0], z = ds[ds.length - 1]; if (v.shiftKey && (document.activeElement === a || document.activeElement.id === 'hoptd')) { v.preventDefault(); z.focus(); } else if (!v.shiftKey && document.activeElement === z) { v.preventDefault(); a.focus(); } }
  });
  // Mở lại app sau khi để nền hơn 5 phút thì tự lấy dữ liệu mới
  var lucAn = 0;
  document.addEventListener('visibilitychange', function () { if (document.hidden) lucAn = Date.now(); else if (lucAn && Date.now() - lucAn > 300000 && S.phien && !S.phien.phaiDoi && !hop.innerHTML && document.activeElement.tagName !== 'INPUT') tai(true); });
  window.addEventListener('beforeinstallprompt', function (v) { v.preventDefault(); moiCai = v; if (!S.phien && !(($('ma') || {}).value)) veVao(); });

  /* ---------- Bắt đầu ---------- */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(function () { /* không cài được thì app vẫn chạy bình thường */ });
  var cu = lay('phien');
  if (cu && cu.the) { S.phien = cu; S.vai = cu.vai; S.trang = cu.vai === 'gv' ? 'nay' : 'bai'; if (cu.phaiDoi) veDoi(); else { S.dl = lay('dl'); if (S.dl && S.dl.tuan) S.tuan = ''; tai(); } }
  else {
    if (!linkDung()) S.loi = 'Chưa dán link máy chủ. Thầy cô mở file config.js trên GitHub và dán link kết thúc bằng /exec.';
    veVao();
  }
  // Kiểm tra máy chủ có đủ hàm; máy chủ cũ thì báo rõ tên hàm còn thiếu
  if (linkDung()) fetch(TTD_LINK.trim(), { redirect: 'follow' }).then(function (r) { return r.json(); }).then(function (o) {
    var thieu = CAN.filter(function (h) { return (o.ham || []).indexOf(h) < 0; });
    if (thieu.length) tin('Máy chủ thiếu hàm: ' + thieu.join(', ') + '. Vào Deploy > Manage deployments > Edit > New version > Deploy.', true, 'Đã hiểu', function () {});
  }).catch(function () { /* lỗi mạng sẽ được báo khi đăng nhập */ });
})();
