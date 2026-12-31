(() => {
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const html = document.documentElement, giam = matchMedia('(prefers-reduced-motion:reduce)').matches, TINH = giam && !html.classList.contains('bat');
const ng = (a, b) => a + Math.random() * (b - a), kep = (v, a, b) => Math.min(b, Math.max(a, v));

/* màn mở đầu: tự hết bằng CSS, chạm hoặc bấm phím thì bỏ qua */
const moDau = $('#mo-dau'); if (html.classList.contains('mo')) { const boQua = () => { html.classList.remove('mo'); moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); }; ['pointerdown', 'keydown', 'wheel'].forEach(k => addEventListener(k, boQua, { passive: true })); moDau.addEventListener('animationend', e => { if (e.target === moDau) { moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); } }); }

/* hiệu ứng luôn chạy; máy đang tắt hoạt ảnh thì có thêm nút để tắt */
if (giam) { const n = $('#hieuUng'); n.hidden = false; n.textContent = TINH ? 'Bật hiệu ứng' : 'Tắt hiệu ứng';
  n.onclick = () => { try { localStorage.setItem('hieu-ung', TINH ? '1' : '0') } catch (e) {} const u = new URL(location.href); u.searchParams.delete('hieuung'); if (TINH) u.searchParams.set('hieuung', '1'); u.hash = ''; location.href = u.href; }; }

/* đọc báo cáo ngay trong trang */
const hop = $('#hop'), kho = $('#hopTrang'); let nho = null, quaVT = false;
const tenTep = TEN.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/ /g, '-');
const moBai = (n, tr = 1) => { const [, ten, so] = BAI[n - 1]; $('#hopTen').textContent = `Bài ${n}. ${ten}`; const p = $('#hopPdf'); p.href = `assets/pdf/bai-${n}.pdf`; p.setAttribute('download', `${tenTep}-Bai-${n}.pdf`);
  $$('.hop-bai button').forEach(b => { const d = +b.dataset.bai === n; b.classList.toggle('dang', d); b.setAttribute('aria-pressed', d); });
  kho.replaceChildren(...Array.from({ length: so }, (_, i) => { const m = new Image(1240, 1754); m.loading = Math.abs(i + 1 - tr) < 2 ? 'eager' : 'lazy'; m.src = `assets/trang/b${n}-${i + 1}.webp`; m.alt = `Bài ${n}, trang ${i + 1} trên ${so}`; return m; }));
  if (!hop.open) { hop.showModal(); html.style.overflow = 'hidden'; if (!TINH && !quaVT) hop.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  kho.scrollTop = tr > 1 ? kho.children[tr - 1].offsetTop - kho.offsetTop - 6 : 0; };
document.addEventListener('click', e => { const b = e.target.closest('[data-bai]'); if (!b) return; if (!hop.contains(b)) nho = b; const mo = () => moBai(+b.dataset.bai, +(b.dataset.trang || 1));
  if (TINH || hop.open || !document.startViewTransition) return mo();
  /* trang nhỏ lớn dần thành báo cáo */
  const o = b.closest('.bai'), tu = b.matches('.nho') ? b : o && $('.nho', o); if (!tu) return mo(); quaVT = true; tu.style.viewTransitionName = 'bao-cao';
  const t = document.startViewTransition(() => { tu.style.viewTransitionName = ''; hop.style.viewTransitionName = 'bao-cao'; mo(); }); t.finished.finally(() => { hop.style.viewTransitionName = tu.style.viewTransitionName = ''; quaVT = false; }); });
$('#hopDong').onclick = () => hop.close(); hop.addEventListener('close', () => { html.style.overflow = ''; kho.replaceChildren(); nho && nho.focus({ preventScroll: true }); });
hop.addEventListener('click', e => { if (e.target === hop) hop.close(); });
const xem = $('#xem'); $$('[data-anh]').forEach(b => b.onclick = () => { const m = $('img', xem); m.src = b.dataset.anh; m.alt = $('img', b).alt; xem.showModal(); }); $('#xemDong').onclick = () => xem.close(); xem.addEventListener('click', e => { if (e.target === xem) xem.close(); });

/* mục đang xem */
const muc = $$('#nav nav a'), phan = muc.map(a => $(a.hash)), ket = $('#ket'); let DO = null, cho = false, cuV = -2;
const doc = () => { cho = false; if (!DO) DO = [...phan, ket].map(e => e.getBoundingClientRect().top + scrollY); const g = scrollY + innerHeight * .5, v = g > DO[3] ? -1 : g > DO[2] ? 2 : g > DO[1] ? 1 : g > DO[0] ? 0 : -1; html.classList.toggle('da-cuon', scrollY > 40);
  if (v !== cuV) { cuV = v; muc.forEach((a, k) => a.classList.toggle('dang', k === v)); } };
const goi = () => { if (!cho) { cho = true; requestAnimationFrame(doc); } }; addEventListener('scroll', goi, { passive: true }); new ResizeObserver(() => { DO = null; goi(); }).observe(document.body); addEventListener('resize', () => { DO = null; goi(); }); doc();
$$('[data-tre] > *').forEach(e => e.style.setProperty('--i', [...e.parentNode.children].indexOf(e)));

if (TINH) return;

/* chuyển động chỉ chạy ở phần đang trên màn hình */
html.classList.add('cd');
const xemVung = new IntersectionObserver(ds => ds.forEach(d => { d.target.classList.toggle('song', d.isIntersecting); if (d.intersectionRatio > .2 || d.intersectionRect.height > innerHeight * .34) d.target.classList.add('da'); }), { threshold: [0, .1, .21, .35] });
const vung = $$('.vung'); vung.forEach(e => xemVung.observe(e));
/* chuột: --mx --my của phần đang xem, từ -1 tới 1 */
let choC = false, mx = 0, my = 0; const theoChuot = []; addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (!choC && theoChuot.length) { choC = true; requestAnimationFrame(() => { choC = false; theoChuot.forEach(f => f(mx, my)); }); } }, { passive: true });
/* nghiêng theo chuột: đặt --rx --ry --px --py */
const nghieng = (e, q, k) => { e.addEventListener('pointermove', v => { if (v.pointerType === 'touch') return; const r = e.getBoundingClientRect(), x = (v.clientX - r.left) / r.width * 2 - 1, y = (v.clientY - r.top) / r.height * 2 - 1, s = q.style; s.setProperty('--ry', (x * k).toFixed(2) + 'deg'); s.setProperty('--rx', (-y * k).toFixed(2) + 'deg'); s.setProperty('--px', x.toFixed(3)); s.setProperty('--py', y.toFixed(3)); }); e.addEventListener('pointerleave', () => ['--rx', '--ry', '--px', '--py'].forEach(n => q.style.removeProperty(n))); };

/* hiệu ứng thêm: thanh tiến độ, chữ tiêu đề nhảy từng từ */
document.body.insertAdjacentHTML("beforeend", "<i class=\"tien\" aria-hidden=\"true\"></i>");
$$("main h2").forEach(h => { h.innerHTML = h.textContent.trim().split(/\s+/).map((t, k) => `<span class="tu" style="--k:${k}">${t}</span>`).join(" "); });
let soHat = 0; const ban = (html, x, y, kf, ms, ease = "ease-out") => { if (soHat > 46) return; soHat++; const e = document.createElement("i"); e.setAttribute("aria-hidden", "true"); e.innerHTML = html; e.style.cssText = `position:fixed;left:0;top:0;pointer-events:none;z-index:60;will-change:transform`; document.body.append(e); const g = s => `translate(${x}px,${y}px) ${s}`; e.animate(kf.map(f => ({ ...f, transform: g(f.transform) })), { duration: ms, easing: ease, fill: "both" }).onfinish = () => { e.remove(); soHat--; }; };
let vx = -99, vy = 0; addEventListener("pointermove", e => { if (e.pointerType === "touch" || Math.hypot(e.clientX - vx, e.clientY - vy) < 46 || document.querySelector("dialog[open]")) return; vx = e.clientX; vy = e.clientY; vet(vx, vy); }, { passive: true });
document.addEventListener("click", e => { if (!document.querySelector("dialog[open]") && e.clientX) no(e.clientX, e.clientY); });
/* pháo hoa bằng phần tử nhỏ, tối đa ba quả một lúc */
let soPhao = 0;
const phaoHoa = (cha, x, y, mauP, hinh, tam) => {
  if (soPhao > 2) return; soPhao++;
  const N = 26, chon = () => mauP[Math.random() * mauP.length | 0], c = chon(), c2 = chon(), q = document.createElement('i');
  q.className = 'qua-phao'; q.style.cssText = `left:${x}px;top:${y}px;background:${c}`; cha.append(q);
  q.animate([{ transform: `translateY(${cha.offsetHeight * .45}px) scaleY(5)`, opacity: .2 }, { transform: 'scaleY(1)', opacity: 1 }], { duration: 850, easing: 'cubic-bezier(.1,.6,.3,1)' }).onfinish = () => {
    q.style.background = 'none'; let con = 0;
    q.insertAdjacentHTML('beforeend', `<b class="chop" style="background:radial-gradient(closest-side,${c}aa,${c}00)"></b>`);
    q.firstChild.animate([{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }], { duration: 900, fill: 'both' });
    for (let i = 0; i < N; i++) for (const vong of i % 2 ? [1] : [1, .55]) {
      const t = i / N * 6.2832; let dx = Math.cos(t), dy = Math.sin(t);
      if (hinh === 'tim') { dx = Math.sin(t) ** 3; dy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16; }
      const s = tam * vong, e = document.createElement('b'); e.style.background = vong < 1 ? c2 : c; q.append(e); con++;
      e.animate([{ transform: 'scale(1.6)', opacity: 1, easing: 'cubic-bezier(.1,.7,.2,1)' }, { transform: `translate(${(dx * s).toFixed(1)}px,${(dy * s).toFixed(1)}px) scale(1)`, opacity: 1, offset: .55, easing: 'ease-in' }, { transform: `translate(${(dx * s * 1.08).toFixed(1)}px,${(dy * s + tam * .4).toFixed(1)}px) scale(.2)`, opacity: 0 }], { duration: ng(2100, 2800), easing: 'linear', fill: 'both' }).onfinish = () => { if (!--con) { q.remove(); soPhao--; } };
    }
  };
};
const GN = (s, c = '#7fe0cf') => `<svg width="${s}" height="${s * 1.35}" viewBox="-104 -190 208 285" style="display:block;margin:${-s * .67}px ${-s / 2}px"><path d="M0-178C44-112 88-66 88-8 88 46 48 82 0 82-48 82-88 46-88-8-88-66-44-112 0-178Z" fill="${c}" stroke="#173f30" stroke-width="16"/></svg>`, ANH = (n, s, r = 1) => `<img src="assets/img/${n}.webp" alt="" style="display:block;width:${s}px;max-width:none;margin:${-s / 2 * r}px 0 0 ${-s / 2}px">`, GON = (s, c = '#fff') => `<b style="display:block;width:${s}px;height:${s}px;margin:${-s / 2}px;border-radius:50%;border:5px solid ${c};box-shadow:0 0 0 2px #173f3055"></b>`, MG = ['#7fe0cf', '#d4f7ee', '#8fd488', '#ffd95a'], chonG = () => MG[Math.random() * 4 | 0];
/* chuột để lại giọt nước */
const vet = (x, y) => ban(GN(ng(9, 17), chonG()), x, y, [{ transform: 'scale(.3)', opacity: 1 }, { transform: `translate(${ng(-24, 24)}px,${ng(50, 110)}px) scale(1)`, opacity: 0 }], ng(700, 1200), 'cubic-bezier(.4,0,.8,.6)');
const no = (x, y) => { [0, 160].forEach(t => setTimeout(() => ban(GON(130, t ? '#8fd488' : '#fff'), x, y, [{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1.2)', opacity: 0 }], 750), t)); for (let i = 0; i < 13; i++) { const g = i / 13 * 6.28 + ng(-.2, .2), r = ng(56, 130); ban(i % 4 ? GN(ng(13, 24), chonG()) : ANH(i % 8 ? 'la' : 'la2', ng(22, 34), 1.5), x, y, [{ transform: 'scale(.2)', opacity: 1 }, { transform: `translate(${Math.cos(g) * r}px,${Math.sin(g) * r - 30}px) rotate(${ng(-50, 50)}deg)`, opacity: 1, offset: .42, easing: 'ease-in' }, { transform: `translate(${Math.cos(g) * r * 1.3}px,${Math.sin(g) * r + 130}px) rotate(${ng(-160, 160)}deg)`, opacity: 0 }], ng(900, 1500), 'cubic-bezier(.2,.7,.5,1)'); } };
$$('.tranh').forEach(t => nghieng(t, $('.mon', t), 10));
const toe = (x, y, n = 12, k = 1) => { for (let i = 0; i < n; i++) ban(GN(ng(12, 26) * k, MG[i % 2]), x, y, [{ transform: 'scale(.3)', opacity: 1 }, { transform: `translate(${ng(-110, 110) * k}px,${ng(-150, -50) * k}px)`, opacity: 1, offset: .45, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(${ng(-160, 160) * k}px,${ng(20, 70) * k}px) scale(.6)`, opacity: 0 }], ng(800, 1300), 'cubic-bezier(.1,.7,.5,1)'); };

/* giọt lớn: nước đục trong dần từ trên xuống, chạm để lọc lại */
{
  const g = $('.giot-lon'), d = $('.g-do'), hh = $('.h-be'); let b = false;
  const loc = (tre = 0) => { if (b) return; b = true; d.style.clipPath = 'inset(0)'; const r0 = () => g.getBoundingClientRect(); setTimeout(() => { d.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(100% 0 0 0)' }], { duration: 1900, easing: 'cubic-bezier(.5,0,.4,1)', fill: 'forwards' }).onfinish = e => { d.style.clipPath = 'inset(100% 0 0 0)'; e.target.cancel(); b = false; const r = r0(); toe(r.left + r.width / 2, r.bottom - r.height * .04, 16, 1.4); hh.animate([{ translate: '0 0' }, { translate: '0 -34%' }, { translate: '0 0' }, { translate: '0 -12%' }, { translate: '0 0' }], { duration: 900, easing: 'ease-out' }); }; for (let i = 0; i < 9; i++) setTimeout(() => { const r = r0(); ban(i % 2 ? ANH('la2', ng(24, 40), 1.5) : GN(ng(16, 28)), r.left + r.width * ng(.1, .9), r.top + r.height * (.2 + i * .08), [{ transform: 'scale(.2)', opacity: 1 }, { transform: `translate(${ng(-120, 120)}px,${ng(-70, 60)}px) rotate(${ng(-160, 160)}deg)`, opacity: 0 }], ng(900, 1400)); }, i * 190); }, tre); };
  g.addEventListener('click', () => { g.animate([{ scale: '1 1' }, { scale: '1.1 .88' }, { scale: '.93 1.08' }, { scale: '1.03 .98' }, { scale: '1 1' }], { duration: 800, easing: 'ease-out' }); loc(350); }); loc(html.classList.contains('mo') ? 3300 : 900);
}

/* bể Aerotank: khí nuôi vi sinh, vi sinh ăn BOD5 (mô phỏng minh họa) */
{
  const S = $('#be'), th = $('#aeThanh'), nuoc = $('.ae-nuoc'), bot = $$('.ae-bot i'), an = $$('.ae-ban i'), vk = $$('.ae-vk img'), tin = $('.ae-tin'), B0 = 240; let bod = B0, k = 0, cu = -1, cuoi = 0, tuDo = null, xong = false;
  const datK = v => { k = v; th.value = v; th.style.setProperty('--p', v + '%'); $('#aeKhi').textContent = Math.round(v) + '%'; $('#aeDien').textContent = v < 5 ? 'Tắt' : v < 40 ? 'Thấp' : v < 78 ? 'Vừa' : 'Cao'; const n = Math.round(v / 100 * bot.length); bot.forEach((b, i) => b.classList.toggle('co', i * 7 % bot.length < n)); vk.forEach(x => x.getAnimations().forEach(a => a.playbackRate = .35 + v / 100 * 1.9)); };
  /* mức BOD5 thấp nhất đạt được theo lượng khí: thiếu khí xử lý kém, dư khí làm vỡ bông bùn */
  const day = v => B0 * (v < 60 ? 1 - .93 * Math.pow(v / 60, .8) : v < 78 ? .07 : .07 + (v - 78) / 22 * .13);
  const ve = () => { const h = Math.round((1 - bod / B0) * 100), v = kep((B0 - bod) / (B0 * .93), 0, 1); if (h !== cu) { cu = h; $('#aeBod').textContent = Math.round(bod) + ' mg/L'; $('#aeHieu').textContent = h + '%'; nuoc.style.setProperty('--v', v.toFixed(3)); an.forEach((e, i) => e.style.scale = i / an.length < 1 - v * 1.02 ? 1 : 0); } tin.textContent = k < 5 ? 'Chưa có khí. Vi sinh vật đói oxy, nước vẫn đục.' : k < 40 ? 'Khí còn ít, nước trong chậm và chưa đạt.' : k < 78 ? (h >= 85 ? 'Đạt vùng 85 đến 95% như báo cáo Bài 3 nêu.' : 'Khí vừa đủ, vi sinh vật đang ăn chất bẩn.') : 'Khí quá nhiều: tốn điện và làm vỡ bông bùn.'; if (h >= 90 && !xong) { xong = true; const r = nuoc.getBoundingClientRect(); toe(r.left + r.width / 2, r.top + 20, 18, 1.5); } };
  const nhip = t => { requestAnimationFrame(nhip); if (!S.classList.contains('song') || t - cuoi < 90) return; const dt = Math.min(.2, (t - cuoi) / 1000); cuoi = t; const m = day(k); bod += (m - bod) * dt * (m < bod ? .35 + k / 100 * .5 : .25); ve(); }; requestAnimationFrame(nhip);
  const keo = v => { clearInterval(tuDo); datK(v); }; th.addEventListener('input', () => keo(+th.value));
  const tuKeo = () => { let v = 0; clearInterval(tuDo); tuDo = setInterval(() => { v += 2; datK(v); if (v >= 66) clearInterval(tuDo); }, 45); };
  $('#aeMoi').onclick = () => { bod = B0; xong = false; clearInterval(tuDo); datK(0); ve(); nuoc.animate([{ transform: 'translateY(60%)' }, { transform: 'translateY(-3%)' }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.3,.7,.4,1)' }); }; datK(0); ve();
  new MutationObserver((d, o) => { if (S.classList.contains('da')) { o.disconnect(); setTimeout(tuKeo, 1100); } }).observe(S, { attributes: true, attributeFilter: ['class'] });
}
const CA_TU = false, LINH_VAT = '<img src="assets/img/lv.webp" alt="">';
/* phần nào hiện lần đầu thì cá nhảy qua màn hình, hoặc một đợt lá bay */
let lanG = 0; const GIO = () => { const w = innerWidth, H = innerHeight, d = lanG % 4 < 2 ? 1 : -1; if (lanG++ % 2) { for (let i = 0; i < 15; i++) setTimeout(() => ban(ANH(i % 2 ? 'la' : 'la2', ng(26, 54), 1.5), d > 0 ? -50 : w + 50, H * ng(.1, .8), [{ transform: 'rotate(0deg)' }, { transform: `translate(${d * w * .5}px,${ng(-90, 60)}px) rotate(${d * ng(200, 400)}deg)`, offset: .5 }, { transform: `translate(${d * (w + 160)}px,${ng(-60, 160)}px) rotate(${d * ng(500, 900)}deg)` }], ng(1900, 2900), 'cubic-bezier(.4,.1,.6,.9)'), i * 75); return; } const s = kep(w * .08, 80, 190), x0 = w * (d > 0 ? .12 : .88), L = d * w * .7, K = []; for (let i = 0; i <= 10; i++) { const t = i / 10; K.push({ transform: `translate(${L * t}px,${-H * .62 * 4 * t * (1 - t)}px) rotate(${d * (-58 + 116 * t)}deg)` }); } toe(x0, H, 12, 1.4); ban(`<img src="assets/img/ca${lanG % 4 > 1 ? 2 : ''}.webp" alt="" style="display:block;width:${s}px;max-width:none;margin:${-s * .3}px 0 0 ${-s / 2}px;scale:${d} 1">`, x0, H + s * .5, K, 1700, 'linear'); for (let i = 1; i < 10; i++) setTimeout(() => { const t = i / 10; ban(GN(ng(12, 22)), x0 + L * t, H - H * .62 * 4 * t * (1 - t) + s * .4, [{ transform: 'none', opacity: 1 }, { transform: `translate(${ng(-20, 20)}px,${ng(90, 200)}px)`, opacity: 0 }], ng(700, 1100), 'ease-in'); }, i * 170); setTimeout(() => toe(x0 + L, H, 14, 1.5), 1620); };
{
  const san = $('#ket'), troi = $('.troi-dem'), co = () => kep(innerWidth * .07, 60, 170); let h = 0;
  const ca = (x, y) => { const s = ng(70, 130) * kep(innerWidth / 1440, .7, 1.7), d = Math.random() < .5 ? -1 : 1, c = san.offsetHeight * ng(.3, .46), K = []; for (let i = 0; i <= 10; i++) { const t = i / 10; K.push({ transform: `translate(${d * s * 2.6 * t}px,${-c * 4 * t * (1 - t)}px) rotate(${d * (-64 + 128 * t)}deg)`, opacity: t === 1 ? 0 : 1 }); } const gon = (a, b) => { const e = document.createElement('i'); e.style.cssText = `position:absolute;left:${a - s}px;top:${b - s * .16}px;width:${s * 2}px;height:${s * .34}px;border:4px solid #fff;border-radius:50%`; troi.append(e); e.animate([{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1.3)', opacity: 0 }], { duration: 1300, easing: 'ease-out', fill: 'both' }).onfinish = () => e.remove(); }, e = document.createElement('img'); e.src = `assets/img/${++h % 2 ? 'ca' : 'ca2'}.webp`; e.alt = ''; e.style.cssText = `position:absolute;left:${x - s / 2}px;top:${y - s * .3}px;width:${s}px;max-width:none;scale:${d} 1`; troi.append(e); gon(x, y); e.animate(K, { duration: 1500, fill: 'both' }).onfinish = () => { e.remove(); gon(x + d * s * 2.6, y); const r = san.getBoundingClientRect(); toe(x + d * s * 2.6, r.top + y, 9); }; if (h % 2) setTimeout(() => phaoHoa(troi, x + d * s * 1.3, y - c, ['#1f7a4d', '#3fa865', '#ffd95a', '#ffffff'], 'tron', co()), 300); };
  san.addEventListener('click', e => { if (e.target.closest('a')) return; const r = san.getBoundingClientRect(); ca(e.clientX, kep(e.clientY - r.top, r.height * .74, r.height * .88)); });
  const hoi = () => { if (san.classList.contains('song') && !document.hidden && !$('dialog[open]') && san.getBoundingClientRect().top < innerHeight * .5) ca((Math.random() < .5 ? ng(.12, .32) : ng(.66, .86)) * innerWidth, ng(.74, .86) * san.offsetHeight); setTimeout(hoi, ng(1700, 3000)); }; hoi();
}
/* lớp hiệu ứng thứ hai */
{
  /* tên: từng chữ nhún, rê chuột vào thì bật lên */
  const h = $('h1'); let k = 0; h.setAttribute('aria-label', h.textContent.trim().normalize('NFC').replace(/\s+/g, ' '));
  const tach = n => [...n.childNodes].forEach(c => {
    if (c.nodeType !== 3) return tach(c);
    const f = document.createDocumentFragment();
    c.textContent.normalize('NFC').split(/(\s+)/).forEach(t => {
      if (!t) return; if (!t.trim()) return f.append(' ');
      const w = document.createElement('span'); w.className = 'tu-ten'; w.setAttribute('aria-hidden', 'true');
      (CA_TU ? [t] : [...t]).forEach(x => { const s = document.createElement('i'); s.className = 'kt'; s.style.setProperty('--k', k++); s.textContent = x; w.append(s); });
      f.append(w);
    });
    c.replaceWith(f);
  });
  tach(h);
  $$('.kt').forEach(s => s.addEventListener('pointerenter', () => s.animate([{ translate: '0 0', rotate: '0deg' }, { translate: '0 -.2em', rotate: ng(-14, 14) + 'deg', offset: .35 }, { translate: '0 .04em', rotate: '0deg', offset: .72 }, { translate: '0 0', rotate: '0deg' }], { duration: 620, easing: 'ease-out' })));

  /* nút hút nhẹ theo chuột */
  $$('main .nut').forEach(n => {
    n.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = n.getBoundingClientRect(); n.style.translate = `${((e.clientX - r.left - r.width / 2) * .22).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * .3).toFixed(1)}px`; });
    n.addEventListener('pointerleave', () => { n.style.translate = ''; });
  });

  /* thẻ tổng kết nghiêng 3D */
  $$('.bon article').forEach(a => nghieng(a, a, 5));

  /* lộ trình sáu bài ở mép phải */
  document.body.insertAdjacentHTML('beforeend', `<nav class="lo-trinh" aria-label="Sáu bài tập"><i class="ray"></i>${BAI.map(([n, t], i) => `<a href="#bai-${n}" style="top:${i * 20}%" aria-label="Bài ${n}: ${t}"><b>${n}</b><span>Bài ${n}</span></a>`).join('')}<i class="linh-vat">${LINH_VAT}</i></nav>`);
  const lo = $('.lo-trinh'), lv = $('.linh-vat'), cham = $$('.lo-trinh a'), bai = $$('.bai'), ten = $('.ten'), canh1 = $('#dau .canh');
  let moc = null, choL = false, cuP = -1, H = innerHeight;
  const chay = () => {
    choL = false; const y = scrollY;
    if (!moc) { H = innerHeight; moc = bai.map(b => b.getBoundingClientRect().top + scrollY); }
    const g = y + H * .35; let p = 0;
    for (let i = 0; i < 6; i++) if (g >= moc[i]) p = i + (i < 5 ? kep((g - moc[i]) / (moc[i + 1] - moc[i]), 0, 1) : 0);
    lo.classList.toggle('hien-lo', y > H * .6);
    if (Math.abs(p - cuP) > .002) { lv.style.transform = `translateY(${(p / 5 * lo.offsetHeight).toFixed(1)}px)`; const d = g >= moc[0] ? Math.floor(p + .001) : -1; cham.forEach((a, i) => a.classList.toggle('qua', i <= d)); cuP = p; }
    /* màn đầu lùi dần khi cuộn */
    if (y < H * 1.1) { const c = y / H; ten.style.translate = `0 ${(y * .3).toFixed(1)}px`; ten.style.opacity = kep(1.15 - c * 1.5, 0, 1); canh1.style.scale = (1 + c * .1).toFixed(4); }
  };
  const goiL = () => { if (!choL) { choL = true; requestAnimationFrame(chay); } }, lamMoi = () => { moc = null; cuP = -1; goiL(); };
  addEventListener('scroll', goiL, { passive: true }); addEventListener('resize', lamMoi); new ResizeObserver(lamMoi).observe(document.body); chay();

  /* phần nào hiện lần đầu thì có một đợt gió */
  new MutationObserver(ds => ds.forEach(d => { const v = d.target; if (v.matches('.vung.da') && v.id !== 'dau' && !v.dataset.gio) { v.dataset.gio = 1; if (!$('dialog[open]')) GIO(); } })).observe($('main'), { subtree: true, attributes: true, attributeFilter: ['class'] });
}

})();
