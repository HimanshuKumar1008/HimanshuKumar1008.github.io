
  /* ---------- utilities ---------- */
  const $ = (s, el=document) => el.querySelector(s);
  const $$ = (s, el=document) => Array.from(el.querySelectorAll(s));

  // set year
  $('#year')?.textContent = new Date().getFullYear();

// Theme toggle (persist)
document.addEventListener('DOMContentLoaded', () => {
  const themeToggle = document.getElementById('themeToggle');
  const root = document.documentElement;

  const stored = localStorage.getItem('theme') || 'dark';
  root.setAttribute('data-theme', stored);
  themeToggle.textContent = stored === 'light' ? '☀️' : '🌙';

  themeToggle.addEventListener('click', () => {
    const cur = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', cur);
    localStorage.setItem('theme', cur);
    themeToggle.textContent = cur === 'light' ? '☀️' : '🌙';
  });
});
  // mobile menu
  const hamburger = $('#hamburger'), navLinks = $('#navLinks');
  hamburger?.addEventListener('click', () => {
    const show = navLinks.style.display === 'flex';
    navLinks.style.display = show ? '' : 'flex';
    navLinks.style.flexDirection = 'column';
    navLinks.style.position = 'absolute';
    navLinks.style.right = '12px';
    navLinks.style.top = '64px';
    navLinks.style.background = 'linear-gradient(180deg, rgba(255,255,255,0.02), transparent)';
    navLinks.style.padding = '12px';
    navLinks.style.borderRadius = '12px';
  });

  // typing effect
  (function typing(){
    const el = document.getElementById('typing');
    if(!el) return;
    const phrases = ['Data Analyst','Power BI Specialist','SQL • Python • Excel','Data Storyteller'];
    let pi=0, pos=0, dir=1;
    setInterval(()=> {
      const full = phrases[pi];
      if(dir===1){ pos++; el.textContent = full.slice(0,pos) + ' |'; if(pos===full.length){ dir=-1; setTimeout(()=>{},700) } }
      else { pos--; el.textContent = full.slice(0,pos) + ' |'; if(pos===0){ dir=1; pi=(pi+1)%phrases.length } }
    },70);
  })();

  // reveal on scroll
  const reveals = $$('.reveal');
  const rObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if(e.isIntersecting){ e.target.classList.add('show'); rObs.unobserve(e.target); }
    });
  }, {threshold: .12});
  reveals.forEach(r => rObs.observe(r));

  // skill ring animation (reads --p)
  $$('.ring').forEach(r => {
    const pct = getComputedStyle(r).getPropertyValue('--p')?.trim() || '0';
    r.style.background = `conic-gradient(var(--accent) ${pct}%, rgba(255,255,255,0.06) 0)`;
    // small numeric inside
    r.textContent = pct + '%';
  });

  // animated counters on profile
  function animateCount(el, to, dur=900){
    let start=0, startT=null;
    function step(ts){
      if(!startT) startT=ts;
      const prog = Math.min((ts-startT)/dur,1);
      el.textContent = Math.floor(prog * to);
      if(prog < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  const profile = document.querySelector('.profile-card');
  const pObs = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if(e.isIntersecting){
        animateCount($('#projCount'), 8, 900);
        animateCount($('#dashCount'), 5, 900);
        animateCount($('#expYears'), 10, 900);
        obs.unobserve(e.target);
      }
    });
  }, {threshold:0.4});
  if(profile) pObs.observe(profile);

  // sparkline (canvas)
  (function(){
    const canvas = document.getElementById('spark');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    const data = [12,18,14,22,20,26,24,30,28,34,30,36]; // sample values
    // scale and draw
    ctx.clearRect(0,0,w,h);
    ctx.beginPath();
    const max = Math.max(...data), min = Math.min(...data);
    const pad = 6;
    data.forEach((v,i) => {
      const x = pad + i*( (w - 2*pad) / (data.length-1) );
      const y = h - pad - ((v - min)/(max-min)) * (h - 2*pad);
      if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    });
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2; ctx.stroke();
    // gradient fill
    const grad = ctx.createLinearGradient(0,0,0,h);
    grad.addColorStop(0, 'rgba(123,97,255,0.12)');
    grad.addColorStop(1, 'rgba(0,212,255,0.02)');
    ctx.lineTo(w-pad, h); ctx.lineTo(pad, h); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();
  })();

  // project modal
  const projGrid = $('#projGrid'), modalBack = $('#modalBack'), mTitle = $('#mTitle'), mDesc = $('#mDesc'), mImg = $('#mImg'), mLink = $('#mLink'), mTech = $('#mTech'), mClose = $('#mClose');
  projGrid?.addEventListener('click', (e)=>{
    const card = e.target.closest('.proj');
    if(!card) return;
    mTitle.textContent = card.dataset.title;
    mDesc.textContent = card.dataset.desc;
    mImg.src = card.dataset.img;
    mLink.href = card.dataset.link || '#';
    mTech.textContent = (card.dataset.type || '').toUpperCase();
    modalBack.style.display = 'grid';
  });
  mClose?.addEventListener('click', ()=> modalBack.style.display='none');
  modalBack?.addEventListener('click', (e)=> { if(e.target === modalBack) modalBack.style.display='none' });
  document.addEventListener('keydown', (e)=> { if(e.key === 'Escape') modalBack.style.display='none' });

  function openProject(e, btn){
    e.stopPropagation();
    const card = btn.closest('.proj');
    card?.click();
  }

  // project filters
  $$('.chip-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.chip-filter').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      $$('.proj').forEach(p => {
        p.style.display = (f === 'all' || p.dataset.type === f) ? 'block' : 'none';
      });
    });
  });

  // projects tilt-on-hover (simple)
  $$('.proj').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left; const y = e.clientY - rect.top;
      const cx = rect.width/2, cy = rect.height/2;
      const dx = (x - cx) / cx; const dy = (y - cy) / cy;
      card.style.transform = `translateY(-10px) rotateX(${dy*6}deg) rotateY(${dx*6}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  // accordion internships
  $$('.acc-head').forEach(head => head.addEventListener('click', () => {
    const body = head.nextElementSibling;
    const shown = body.style.display === 'block';
    $$('.acc-body').forEach(b => b.style.display = 'none');
    if(!shown) body.style.display = 'block';
  }));

  // contact form
  const form = $('#contactForm'), toast = $('#toast');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#name').value.trim(), email = $('#email').value.trim();
    if(!name || !email.includes('@')){ alert('Please provide valid name and email'); return; }
    toast.style.display = 'block';
    setTimeout(()=>{ toast.style.display = 'none'; form.reset(); }, 1700);
  });

  // back to top
  const topBtn = $('#topBtn');
  window.addEventListener('scroll', () => {
    if(window.scrollY > 420) topBtn.classList.add('show'); else topBtn.classList.remove('show');
  });
  topBtn.addEventListener('click', ()=> window.scrollTo({top:0,behavior:'smooth'}));

  // copy email helper
  function copyEmail(){
    const email = $('#emailText').textContent;
    navigator.clipboard?.writeText(email).then(()=> alert('Email copied to clipboard'));
  }
  window.copyEmail = copyEmail;

  // resume download demo (replace with link to PDF hosted)
  function downloadResume(){
    const txt = `Himanshu Kumar - Data Analyst\nEmail: yourname@example.com\nPhone: +91 98765 43210\nSkills: SQL, Power BI, Python, Excel\nExperience: Internship at Creambell\n`;
    const blob = new Blob([txt], {type:'text/plain'}); const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'Himanshu_Kumar_Resume.txt'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }
  window.downloadResume = downloadResume;

  // nav active on scroll
  const secObs = new IntersectionObserver(entries=>{
    entries.forEach(en=>{
      if(en.isIntersecting){
        $$('.nav-link').forEach(a=>a.classList.remove('active'));
        const id = en.target.id;
        const link = document.querySelector(`.nav-link[href="#${id}"]`);
        if(link) link.classList.add('active');
      }
    });
  }, {rootMargin:'-40% 0px -40% 0px', threshold:0});
  $$('.reveal').forEach(s => secObs.observe(s));

  // small: close mobile nav when click link
  $$('.nav-link').forEach(a => a.addEventListener('click', ()=> {
    if(window.innerWidth <= 960) navLinks.style.display = '';
  }));

  // allow 't' key to toggle theme (handy)
  document.addEventListener('keydown', e => { if(e.key.toLowerCase() === 't'){ const cur = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light'; root.setAttribute('data-theme', cur); localStorage.setItem('theme', cur); } });

  // initialize theme icon
  (function initThemeIcon(){
    const cur = root.getAttribute('data-theme') || 'dark';
    themeToggle.textContent = cur === 'light' ? '☀️' : '🌙';
  })();

  // ensure rings read computed --p in case theme changed
  setTimeout(()=> $$('.ring').forEach(r => {
    const pct = getComputedStyle(r).getPropertyValue('--p')?.trim().replace('%','') || '0';
    r.style.background = `conic-gradient(var(--accent) ${pct}%, rgba(255,255,255,0.06) 0)`;
    r.textContent = pct + '%';
  }), 200);

