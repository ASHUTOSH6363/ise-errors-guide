// Interactive behaviors: log rendering, filtering, Mermaid init
document.addEventListener('DOMContentLoaded',()=>{
  if(window.mermaid) mermaid.initialize({startOnLoad:true, theme: 'default'});

  const sampleLogs = [
    {ts:'2026-06-19T09:12:03Z', code:5200, user:'alice', mac:'00:11:22:33:44:55', ssid:'CORP-WIFI', msg:'Authentication succeeded (PEAP) - 5200'},
    {ts:'2026-06-19T09:12:50Z', code:5201, user:'alice', mac:'00:11:22:33:44:55', ssid:'CORP-WIFI', msg:'PEAP inner auth succeeded - 5201'},
    {ts:'2026-06-19T09:13:05Z', code:5220, user:'srv01', mac:'aa:11:bb:22:cc:33', ssid:'WIRED', msg:'EAP-TLS succeeded - machine cert validated'},
    {ts:'2026-06-19T09:13:21Z', code:5400, user:'bob', mac:'aa:bb:cc:dd:ee:ff', ssid:'GUEST', msg:'Authentication failed - bad password'},
    {ts:'2026-06-19T09:13:45Z', code:5280, user:'printer01', mac:'de:ad:be:ef:00:01', ssid:'WIRED', msg:'MAB accepted - printer'},
    {ts:'2026-06-19T09:14:05Z', code:5411, user:'charlie', mac:'11:22:33:44:55:66', ssid:'CORP-WIFI', msg:'Supplicant stopped responding during EAP'},
    {ts:'2026-06-19T09:14:25Z', code:5413, user:'ap01', mac:'aa:aa:aa:aa:aa:aa', ssid:'N/A', msg:'Duplicate RADIUS request dropped (retries) - 5413'},
    {ts:'2026-06-19T09:15:40Z', code:5440, user:'donna', mac:'77:88:99:aa:bb:cc', ssid:'CORP-WIFI', msg:'Endpoint abandoned EAP session (roaming) - 5440'},
    {ts:'2026-06-19T09:16:50Z', code:3000, user:'edge-device', mac:'ff:ee:dd:cc:bb:aa', ssid:'N/A', msg:'Accounting Start - session initiated'},
    {ts:'2026-06-19T09:17:10Z', code:3002, user:'edge-device', mac:'ff:ee:dd:cc:bb:aa', ssid:'N/A', msg:'Interim accounting update - 3002'},
    {ts:'2026-06-19T09:17:30Z', code:12514, user:'eve', mac:'12:34:56:78:9a:bc', ssid:'CORP-WIFI', msg:'EAP-TLS failed TLS handshake - server cert untrusted'},
    {ts:'2026-06-19T09:17:50Z', code:12520, user:'frank', mac:'21:43:65:87:a9:cb', ssid:'CORP-WIFI', msg:'Client certificate revoked - 12520'},
    {ts:'2026-06-19T09:18:11Z', code:5405, user:'fw01', mac:'n/a', ssid:'N/A', msg:'RADIUS Request dropped - shared secret mismatch'},
    {ts:'2026-06-19T09:18:40Z', code:5436, user:'switch01', mac:'n/a', ssid:'N/A', msg:'Missing Message-Authenticator attribute'},
    {ts:'2026-06-19T09:19:05Z', code:5460, user:'n/a', mac:'n/a', ssid:'N/A', msg:'RADIUS timeout - no response from ISE'},
    {ts:'2026-06-19T09:20:01Z', code:80002, user:'unknown', mac:'99:88:77:66:55:44', ssid:'N/A', msg:'Profiler endpoint newly detected'},
    {ts:'2026-06-19T09:20:30Z', code:80003, user:'unknown', mac:'99:88:77:66:55:44', ssid:'N/A', msg:'Profiler profile transitioned to Corporate-Laptop'},
    {ts:'2026-06-19T09:21:05Z', code:11005, user:'grace', mac:'55:44:33:22:11:00', ssid:'CORP-WIFI', msg:'Authorization failed - policy deny'},
    {ts:'2026-06-19T09:21:30Z', code:24408, user:'harry', mac:'66:77:88:99:aa:bb', ssid:'CORP-WIFI', msg:'AD Wrong password - 24408'},
    {ts:'2026-06-19T09:22:00Z', code:24422, user:'ida', mac:'cc:dd:ee:ff:00:11', ssid:'WIRED', msg:'Account locked out - 24422'},
    {ts:'2026-06-19T09:22:30Z', code:24206, user:'svc_account', mac:'n/a', ssid:'N/A', msg:'AD connection error - LDAP bind failed'},
    {ts:'2026-06-19T09:23:10Z', code:24600, user:'svc_account', mac:'n/a', ssid:'N/A', msg:'AD RPC timeout - possible firewall between ISE and DC'},
    {ts:'2026-06-19T09:24:00Z', code:12530, user:'eve', mac:'12:34:56:78:9a:bc', ssid:'CORP-WIFI', msg:'Server certificate expired - 12530'},
    {ts:'2026-06-19T09:24:35Z', code:12540, user:'n/a', mac:'n/a', ssid:'N/A', msg:'PKI CRL retrieval failure - 12540'},
    {ts:'2026-06-19T09:25:00Z', code:3050, user:'edge-device', mac:'ff:ee:dd:cc:bb:aa', ssid:'N/A', msg:'Accounting stop - abrupt disconnect'},
    {ts:'2026-06-19T09:25:30Z', code:80004, user:'unknown', mac:'12:23:34:45:56:67', ssid:'N/A', msg:'Profiler learning error - probe timeouts'},
    {ts:'2026-06-19T09:26:00Z', code:12935, user:'ivan', mac:'ab:cd:ef:12:34:56', ssid:'CORP-WIFI', msg:'Supplicant stopped responding during EAP-TLS - 12935'}
  ];

  const codeFilter = document.getElementById('codeFilter');
  const searchInput = document.getElementById('searchInput');
  const logsEl = document.getElementById('logs');
  const resetBtn = document.getElementById('resetBtn');

  const uniqueCodes = Array.from(new Set(sampleLogs.map(l=>l.code))).sort((a,b)=>a-b);
  uniqueCodes.forEach(c=>{
    const o=document.createElement('option');o.value=c;o.textContent=c;codeFilter.appendChild(o);
  });

  function renderLogs(list){
    logsEl.innerHTML='';
    if(!list.length){logsEl.innerHTML='<p class="note">No logs match the current filter.</p>';return}
    list.forEach(l=>{
      const node=document.createElement('div');node.className='log-item';
      node.innerHTML=`<div class="log-left"><div class="log-meta"><span class="log-code">${l.code}</span><span>${l.ts} • ${l.ssid} • ${l.mac}</span></div><div class="log-msg"><strong>${l.user}</strong>: ${escapeHtml(l.msg)}</div></div><div class="log-actions"><button data-json='${JSON.stringify(l)}' class="details">Details</button></div>`;
      logsEl.appendChild(node);
    });

    document.querySelectorAll('.details').forEach(btn=>btn.addEventListener('click',e=>{
      const j=JSON.parse(btn.getAttribute('data-json'));
      alert(`Code: ${j.code}\nTime: ${j.ts}\nUser: ${j.user}\nMAC: ${j.mac}\nSSID: ${j.ssid}\nMessage: ${j.msg}`);
    }));
  }

  function applyFilters(){
    const code = codeFilter.value;
    const q = (searchInput.value||'').toLowerCase().trim();
    let list = sampleLogs.slice();
    if(code!=='all') list = list.filter(l=>String(l.code)===String(code));
    if(q) list = list.filter(l=>Object.values(l).join(' ').toLowerCase().includes(q));
    renderLogs(list);
  }

  codeFilter.addEventListener('change',applyFilters);
  searchInput.addEventListener('input',debounce(applyFilters,200));
  resetBtn.addEventListener('click',()=>{codeFilter.value='all';searchInput.value='';applyFilters();});

  applyFilters();

  // helpers
  function debounce(fn,ms){let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn.apply(this,a),ms)}}
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

  // ensure mermaid diagrams render when in view
  if(window.mermaid){setTimeout(()=>{try{mermaid.init(undefined, document.querySelectorAll('.mermaid'))}catch(e){console.warn('Mermaid render error',e)}},500)}
});
