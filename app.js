const $=s=>document.querySelector(s);
// Gambar: pakai assets/images/<slot>.jpg bila ada (foto asli), jika tidak jatuh ke <slot>.svg
const img=(slot,alt='',cls='')=>`<img class="${cls}" src="assets/images/${slot}.jpg" alt="${alt}" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='assets/images/${slot}.svg'}">`;
const jt=n=>Math.abs(n)>=1e6?'Rp '+(n/1e6).toFixed(1).replace('.',',')+' jt':'Rp '+Math.round(n).toLocaleString('id-ID');
const nf=n=>Math.round(n).toLocaleString('id-ID');
const pc=n=>(n*100).toFixed(1).replace('.',',')+'%';
const P={};D.prod.forEach(p=>{p.cn=D.kat[p.c];P[p.k]=p});
const B=D.batch.map(b=>{const p=P[b.p];return {...b,n:p.n,c:p.c,hb:p.hb,hj:p.hj,val:b.st*p.hb,rv:b.risk*p.hb}});
const BIN=['Sudah kedaluwarsa','1–30 hari','31–90 hari','91–180 hari','Lebih dari 180 hari'];
const bin=d=>d<=0?0:d<=30?1:d<=90?2:d<=180?3:4;
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
Chart.defaults.font.family="'Jost',system-ui,-apple-system,'Segoe UI',sans-serif";
let cat='ALL',tab='b',all=false,ch={};
const dayTxt=d=>d<=0?`Lewat ${-d} hari`:`${d} hari lagi`;
const act=b=>b.d<=0?'Tarik dari rak, catat write-off':b.risk>0&&b.d<=30?`Diskon hingga ${Math.min(50,Math.floor((b.hj-b.hb)/b.hj*100))}% (masih impas)`:b.risk>0?'Bundling atau promosi FEFO':'Pantau';

function calc(c){
 const ps=D.prod.filter(p=>c=='ALL'||p.c==c),bs=B.filter(b=>c=='ALL'||b.c==c);
 const omzet=sum(ps,p=>p.jual*p.hj),laba=sum(ps,p=>p.jual*(p.hj-p.hb));
 const rsk=sum(ps,p=>p.rsk),rtr=sum(ps,p=>p.rtr),jual=sum(ps,p=>p.jual);
 const exp=bs.filter(b=>b.d<=0),disc=bs.filter(b=>b.d>0&&b.d<=90&&b.risk>0);
 const re=ps.filter(p=>p.v>0&&(p.st<=p.min||p.st/p.v<14)).map(p=>({...p,cover:p.st/p.v,qty:Math.max(0,Math.ceil(p.v*30)+p.min-p.st)})).sort((a,b)=>a.cover-b.cover);
 const dead=ps.filter(p=>p.v==0&&p.st>0);
 return {ps,bs,omzet,laba,rsk,rtr,jual,loss:(rsk+rtr)/(jual+rsk+rtr),val:sum(bs,b=>b.val),rv:sum(bs,b=>b.rv),exp,expV:sum(exp,b=>b.val),disc,discU:sum(disc,b=>b.risk),discV:sum(disc,b=>b.rv),re,reV:sum(re,p=>p.qty*p.hb),dead,deadV:sum(dead,p=>p.st*p.hb),
  rskV:sum(ps,p=>p.rsk*p.hb)};
}
function forecast(c){
 const mm={};D.mon.filter(r=>c=='ALL'||r.c==c).forEach(r=>mm[r.M]=(mm[r.M]||0)+r.j);
 const ks=Object.keys(mm).sort(),y=ks.map(k=>mm[k]);y[y.length-1]*=30/(parseInt(D.today)||30);
 const t=y.slice(-6),n=t.length,xm=(n-1)/2,ym=t.reduce((a,b)=>a+b)/n;
 let sxy=0,sxx=0;t.forEach((v,i)=>{sxy+=(i-xm)*(v-ym);sxx+=(i-xm)**2});
 const s=sxy/sxx,a=ym-s*xm,f=i=>Math.max(0,a+s*i);
 const rmse=Math.sqrt(t.reduce((q,v,i)=>q+(v-f(i))**2,0)/n);
 return {y,raw:ks.map(k=>mm[k]),fc:[n,n+1,n+2].map(f),rmse,slope:s};
}
function render(){
 const R=calc(cat),F=forecast(cat),nm=cat=='ALL'?'seluruh kategori':D.kat[cat];
 $('#tgl').textContent=D.today;
 $('#filterNote').textContent='Menampilkan '+nm+'.';
 $('#badges').innerHTML=`<div><b>${nf(R.ps.length)}</b>produk</div><div><b>${nf(R.bs.length)}</b>batch aktif</div><div><b>${nf(sum(R.bs,b=>b.st))}</b>unit di gudang</div>`;
 const urg=R.bs.filter(b=>b.d<=30&&b.risk>0).sort((a,b)=>b.rv-a.rv).slice(0,5);
 $('#urgent').innerHTML=urg.length?urg.map(b=>`<div class="q"><div><strong>${b.n}</strong><span>${b.b}, ${nf(b.risk)} unit berisiko, ${jt(b.rv)}</span></div><div class="chip">${dayTxt(b.d)}</div></div>`).join(''):'<div class="q"><div><strong>Tidak ada batch mendesak</strong><span>Semua batch aman untuk kategori ini.</span></div><div class="chip ok">Aman</div></div>';
 // kategori pills
 $('#catbar').innerHTML=[['ALL','Semua']].concat(Object.entries(D.kat)).map(([k,v])=>{const n=k=='ALL'?B.length:B.filter(b=>b.c==k).length;return `<button class="cat" data-c="${k}" aria-pressed="${k==cat}"><i>${img(k=='ALL'?'hero':'cat-'+k,'')}</i><span><b>${v}</b><small>${n} batch</small></span></button>`}).join('');
 // koleksi (kartu kategori bergambar)
 $('#kolGrid').innerHTML=Object.keys(D.kat).map(k=>{const r=calc(k);return `<button class="kcard" data-c="${k}" aria-pressed="${k==cat}">${img('cat-'+k,D.kat[k])}${r.rv>0?`<span class="chip">${jt(r.rv)} berisiko</span>`:''}<div class="kb"><h3>${D.kat[k]}</h3><span>${r.ps.length} produk · ${nf(sum(r.bs,b=>b.st))} unit · stok ${jt(r.val)}</span></div></button>`}).join('');
 // KPI
 $('#kpis').innerHTML=[
  ['Nilai stok (modal)',jt(R.val),`${nf(sum(R.bs,b=>b.st))} unit`,''],
  ['Diprediksi tak terjual',jt(R.rv),pc(R.rv/R.val||0)+' dari nilai stok','hot'],
  ['Sudah kedaluwarsa',jt(R.expV),`${R.exp.length} batch masih di stok`,''],
  ['Omzet Jan–Nov',jt(R.omzet),`laba kotor ${jt(R.laba)}`,''],
  ['Barang rusak + retur',pc(R.loss),`rusak bernilai ${jt(R.rskV)}`,'']
 ].map(k=>`<div class="kpi ${k[3]}"><span>${k[0]}</span><strong>${k[1]}</strong><small>${k[2]}</small></div>`).join('');
 // chart risiko
 const bi=[0,1,2,3,4].map(i=>R.bs.filter(b=>bin(b.d)==i)),tot=bi.map(a=>sum(a,b=>b.val)),rk=bi.map(a=>sum(a,b=>b.rv));
 mk('cRisk',{type:'bar',data:{labels:BIN.map(s=>s.split(' ').length>2?[s.split(' ').slice(0,1).join(' '),s.split(' ').slice(1).join(' ')]:s),datasets:[{label:'Diprediksi terjual',data:tot.map((v,i)=>v-rk[i]),backgroundColor:css('--sand')},{label:'Berisiko tak terjual',data:rk,backgroundColor:css('--deep')}]},options:opt(true,v=>jt(v))});
 // forecast
 const lab=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des','Jan 27','Feb 27'],ny=F.raw.length;
 const pad=(a,n)=>Array(n).fill(null).concat(a);
 mk('cFc',{type:'line',data:{labels:lab,datasets:[{label:'Aktual',data:F.raw.concat([null,null,null]),borderColor:css('--deep'),backgroundColor:css('--deep'),tension:.25},{label:'Setara 30 hari',data:pad([F.y[F.y.length-1]],ny-1).concat([null,null,null]),pointStyle:'rectRot',borderColor:css('--deep'),backgroundColor:css('--card'),showLine:false,pointRadius:6},{label:'Prakiraan',data:pad([F.y[F.y.length-1]].concat(F.fc),ny-1),borderColor:css('--rose'),backgroundColor:css('--rose'),borderDash:[6,5],tension:0}]},options:opt(false,v=>nf(v))});
 const dec=F.fc[0];
 $('#fcNote').textContent=`Untuk ${nm}, prakiraan Desember sekitar ${nf(dec)} unit (kisaran ${nf(Math.max(0,dec-F.rmse))} sampai ${nf(dec+F.rmse)}), ${F.slope>=0?'naik':'turun'} rata-rata ${nf(Math.abs(F.slope))} unit per bulan.`;
 // supplier
 const sp={};R.ps.forEach(p=>{const s=sp[p.s]=sp[p.s]||{j:0,r:0,t:0};s.j+=p.jual;s.r+=p.rsk;s.t+=p.rtr});
 const sk=Object.keys(sp).sort(),sn=k=>D.sup[k].n.replace(/^(PT|CV|UD) /,'');
 const tt=k=>sp[k].j+sp[k].r+sp[k].t||1;
 mk('cSup',{type:'bar',data:{labels:sk.map(sn),datasets:[{label:'Rusak',data:sk.map(k=>sp[k].r/tt(k)*100),backgroundColor:css('--deep')},{label:'Retur',data:sk.map(k=>sp[k].t/tt(k)*100),backgroundColor:css('--sand')}]},options:{...opt(true,v=>v.toFixed(1)+'%'),indexAxis:'y'}});
 // ===== Ragam grafik: pie, donut, line, bar =====
 const KK=Object.keys(D.kat),pal=[1,2,3,4,5,6].map(i=>css('--c'+i)),cardC=css('--card');
 const CR=KK.map(k=>calc(k));
 const pick=(chart,e)=>{const el=chart.getElementsAtEventForMode(e,'nearest',{intersect:true},true)[0];return el?KK[el.index]:null};
 const clickCat=(e,_,chart)=>{const k=pick(chart,e.native||e);if(k){cat=cat==k?'ALL':k;setTimeout(render,0)}};
 const hoverPtr=(e,els)=>{e.native.target.style.cursor=els.length?'pointer':'default'};
 // pie: komposisi nilai stok per kategori
 const pv=CR.map(r=>r.val),pt=sum(pv,v=>v)||1;
 mk('cPie',{type:'pie',data:{labels:KK.map(k=>D.kat[k]),datasets:[{data:pv,backgroundColor:pal,borderColor:cardC,borderWidth:2,offset:KK.map(k=>k==cat?18:0)}]},
  options:{responsive:true,maintainAspectRatio:false,onClick:clickCat,onHover:hoverPtr,layout:{padding:10},
   plugins:{legend:{position:innerWidth<560?'bottom':'right',labels:{color:css('--mute'),boxWidth:14,padding:12}},tooltip:{callbacks:{label:x=>`${x.label}: ${jt(x.parsed)} (${pc(x.parsed/pt)})`}}}}});
 // donut: terjual vs rusak vs retur (ikut filter)
 const dj=R.jual,dr=R.rsk,dt=R.rtr,dsum=(dj+dr+dt)||1;
 mk('cDon',{type:'doughnut',data:{labels:['Terjual','Rusak','Retur'],datasets:[{data:[dj,dr,dt],backgroundColor:[pal[2],pal[0],pal[3]],borderColor:cardC,borderWidth:2,hoverOffset:8}]},
  options:{responsive:true,maintainAspectRatio:false,cutout:'62%',layout:{padding:10},
   plugins:{legend:{position:innerWidth<560?'bottom':'right',labels:{color:css('--mute'),boxWidth:14,padding:12}},tooltip:{callbacks:{label:x=>`${x.label}: ${nf(x.parsed)} unit (${pc(x.parsed/dsum)})`}}}},
  plugins:[{id:'mid',afterDraw(c){const a=c.chartArea,x=(a.left+a.right)/2,y=(a.top+a.bottom)/2,g=c.ctx;g.save();g.textAlign='center';g.textBaseline='middle';
    g.fillStyle=css('--ink');g.font="500 28px "+css('--serif');g.fillText(pc(R.loss),x,y-8);
    g.fillStyle=css('--mute');g.font="400 13px "+css('--sans');g.fillText('rusak + retur',x,y+18);g.restore()}}]});
 // line: omzet per bulan (ikut filter)
 const rv={};D.mon.filter(r=>cat=='ALL'||r.c==cat).forEach(r=>rv[r.M]=(rv[r.M]||0)+r.rev);
 const rk2=Object.keys(rv).sort(),mn=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
 mk('cRev',{type:'line',data:{labels:rk2.map(k=>mn[+k.slice(5)-1]),datasets:[{label:'Omzet',data:rk2.map(k=>rv[k]),borderColor:css('--deep'),backgroundColor:css('--rose')+'55',fill:true,tension:.3,pointRadius:4,pointBackgroundColor:css('--deep')}]},
  options:{...opt(false,v=>jt(v)),plugins:{legend:{display:false},tooltip:{callbacks:{label:x=>`Omzet: ${jt(x.parsed.y)}`}}}}});
 // bar: nilai stok vs berisiko per kategori (klik = filter)
 mk('cCat',{type:'bar',data:{labels:KK.map(k=>{const w=D.kat[k].split(' ');return w.length>1?[w[0],w.slice(1).join(' ')]:w[0]}),datasets:[
   {label:'Nilai stok',data:CR.map(r=>r.val),backgroundColor:KK.map(k=>k==cat||cat=='ALL'?css('--sand'):css('--line'))},
   {label:'Berisiko tak terjual',data:CR.map(r=>r.rv),backgroundColor:KK.map(k=>k==cat||cat=='ALL'?css('--deep'):css('--rose')+'88')}]},
  options:{...opt(false,v=>jt(v)),onClick:clickCat,onHover:hoverPtr}});

 // tabel kategori
 const rows=Object.keys(D.kat).map(k=>{const r=calc(k);return `<tr tabindex="0" data-c="${k}" class="${k==cat?'sel':''}"><td>${D.kat[k]}</td><td class="n">${jt(r.omzet)}</td><td class="n">${pc(r.laba/r.omzet)}</td><td class="n">${pc(r.loss)}</td><td class="n">${jt(r.rv)}</td></tr>`}).join('');
 $('#catTab').innerHTML=`<tr><th>Kategori</th><th class="n">Omzet</th><th class="n">Margin</th><th class="n">Rusak+retur</th><th class="n">Berisiko</th></tr>`+rows;
 // aksi
 const w=R.disc.length?sum(R.disc,b=>(b.hj-b.hb)/b.hj*b.rv)/R.discV:0;
 $('#acts').innerHTML=`<div class="act a1"><h3>Tarik hari ini</h3><div class="big">${R.exp.length} batch</div><p>Sudah lewat tanggal kedaluwarsa dengan nilai ${jt(R.expV)}. Pisahkan dari rak, catat sebagai write-off, dan ajukan klaim ke supplier bila masih ada ketentuan retur.</p></div>
 <div class="act a2"><h3>Diskon minggu ini</h3><div class="big">${nf(R.discU)} unit</div><p>${R.disc.length} batch kedaluwarsa dalam 90 hari diprediksi tidak habis terjual (${jt(R.discV)}). Beri diskon sampai batas impas, rata-rata ${Math.floor(w*100)}%, atau jadikan bundling.</p></div>
 <div class="act a3"><h3>Pesan ulang</h3><div class="big">${R.re.length} produk</div><p>Stok di bawah minimum atau habis dalam 14 hari. Perkiraan kebutuhan pesanan ${jt(R.reV)} untuk menutup 30 hari ke depan. Tunda pembelian ${R.dead.length} produk tanpa penjualan 60 hari (${jt(R.deadV)} tertahan).</p></div>`;
 drawTab();
}
function drawTab(){
 const R=calc(cat);let h,rows;
 if(tab=='b'){rows=R.bs.filter(b=>b.d<=90||b.risk>0).sort((a,b)=>(b.d<=0)-(a.d<=0)||b.rv-a.rv);
  h=`<tr><th>Produk</th><th>Batch</th><th>Kedaluwarsa</th><th class="n">Sisa stok</th><th class="n">Tak terjual</th><th class="n">Nilai berisiko</th><th>Tindakan</th></tr>`+(all?rows:rows.slice(0,12)).map(b=>`<tr><td><div class="pn">${img('cat-'+b.c,'','th')}<span>${b.n}</span></div></td><td>${b.b}</td><td>${b.exp}<br><span style="color:var(--mute);font-size:13px">${dayTxt(b.d)}</span></td><td class="n">${b.st}</td><td class="n">${b.risk}</td><td class="n">${jt(b.rv)}</td><td>${act(b)}</td></tr>`).join('');}
 else{rows=R.re;
  h=`<tr><th>Produk</th><th class="n">Stok</th><th class="n">Minimum</th><th class="n">Terjual/hari</th><th class="n">Cukup untuk</th><th class="n">Saran pesan</th></tr>`+(all?rows:rows.slice(0,12)).map(p=>`<tr><td><div class="pn">${img('cat-'+p.c,'','th')}<span>${p.n}<br><span style="color:var(--mute);font-size:13px">${D.sup[p.s].n}</span></span></div></td><td class="n">${p.st}</td><td class="n">${p.min}</td><td class="n">${p.v.toFixed(2).replace('.',',')}</td><td class="n">${p.cover<1?'kurang dari 1 hari':nf(p.cover)+' hari'}</td><td class="n">${p.qty} ${'unit'}</td></tr>`).join('');}
 $('#tab').innerHTML=h||'';
 $('#more').style.display=rows.length>12?'':'none';$('#more').textContent=all?'Ringkas daftar':`Tampilkan semua (${rows.length})`;
}
function opt(stack,fmt){const c=css('--mute'),g=css('--line');return {responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:c}},tooltip:{callbacks:{label:x=>`${x.dataset.label}: ${fmt(x.parsed.y??x.parsed.x)}`}}},scales:{x:{stacked:stack,ticks:{color:c},grid:{color:g}},y:{stacked:stack,ticks:{color:c,callback:v=>fmt(v)},grid:{color:g},beginAtZero:true}}}}
function mk(id,cfg){if(ch[id])ch[id].destroy();ch[id]=new Chart($('#'+id),cfg)}

function report(){
 const R=calc('ALL'),F=forecast('ALL'),cs=Object.keys(D.kat).map(k=>({k,...calc(k)})),top=[...cs].sort((a,b)=>b.rv-a.rv)[0],bestM=[...cs].sort((a,b)=>b.laba/b.omzet-a.laba/a.omzet)[0];
 const sp={};D.prod.forEach(p=>{const s=sp[p.s]=sp[p.s]||{j:0,l:0};s.j+=p.jual;s.l+=p.rsk+p.rtr});
 const ws=Object.entries(sp).map(([k,v])=>({k,r:v.l/(v.j+v.l)})).sort((a,b)=>b.r-a.r)[0];
 $('#rep').innerHTML=`
 <div class="box"><h3>Latar belakang</h3><p>Toko Buana Kosmetik menjual produk dengan masa simpan terbatas. Pencatatan stok tanpa tanggal kedaluwarsa membuat barang lama tertinggal di belakang, lalu rusak atau harus dibuang. Pertanyaannya: batch mana yang akan hangus, berapa nilainya, dan apa yang harus dilakukan lebih dulu?</p></div>
 <div class="box"><h3>Proses analisis</h3><ol><li>Menggabungkan enam sheet (produk, kategori, supplier, batch, stok masuk, stok keluar) dan menghitung ulang sisa hari dari ${D.today}.</li><li>Menghitung kecepatan jual per produk dari penjualan 60 hari terakhir.</li><li>Mensimulasikan FEFO: unit batch yang melebihi kapasitas jual sampai tanggal kedaluwarsa dihitung sebagai berisiko.</li><li>Membuat prakiraan unit terjual dengan regresi linear enam bulan terakhir, lalu menurunkan daftar restock dan diskon.</li></ol></div>
 <div class="box full"><h3>Insight</h3><ul>
 <li><b>${jt(R.rv)}</b> (${pc(R.rv/R.val)} dari nilai stok ${jt(R.val)}) diprediksi tidak terjual sebelum kedaluwarsa. Sebanyak ${R.exp.length} batch senilai ${jt(R.expV)} sudah lewat tanggal dan masih tercatat sebagai stok.</li>
 <li>Kategori dengan nilai berisiko terbesar adalah <b>${top.k&&D.kat[top.k]}</b> (${jt(top.rv)}). Margin tertinggi ada di <b>${D.kat[bestM.k]}</b> (${pc(bestM.laba/bestM.omzet)}), sehingga ruang diskon di sana paling lebar.</li>
 <li>${pc(R.loss)} dari seluruh barang keluar berupa barang rusak atau retur, bukan penjualan. Supplier dengan tingkat tertinggi adalah <b>${D.sup[ws.k].n}</b> (${pc(ws.r)}).</li>
 <li>Penjualan naik rata-rata ${nf(F.slope)} unit per bulan dan diprakirakan sekitar ${nf(F.fc[0])} unit pada Desember. Di saat yang sama ${R.re.length} produk hampir habis, sementara ${R.dead.length} produk (${jt(R.deadV)}) tidak terjual sama sekali dalam 60 hari.</li></ul></div>
 <div class="box full"><h3>Rekomendasi</h3><ul>
 <li>Terapkan FEFO di rak dan gudang, dan cek tanggal kedaluwarsa setiap minggu menggunakan daftar batch prioritas di atas.</li>
 <li>Beri diskon atau bundling pada batch yang kedaluwarsa dalam 90 hari, batasnya adalah harga beli agar tetap impas.</li>
 <li>Pesan ulang hanya untuk produk di daftar restock, dengan jumlah mengikuti kecepatan jual, dan hentikan pembelian produk tanpa pergerakan.</li>
 <li>Bicarakan standar pengemasan dan klaim retur dengan supplier yang tingkat rusak atau returnya tertinggi.</li></ul>
 <p style="color:var(--mute);font-size:14px;margin-top:6px">Catatan: data bersifat dummy dan tren penjualannya sangat curam, jadi prakiraan linear sebaiknya diperbarui setiap bulan dan dibaca sebagai arah, bukan angka pasti.</p></div>`;
}
document.addEventListener('click',e=>{
 const c=e.target.closest('[data-c]');if(c){cat=cat==c.dataset.c?'ALL':c.dataset.c;render();return}
 const t=e.target.closest('[data-t]');if(t){tab=t.dataset.t;all=false;document.querySelectorAll('[data-t]').forEach(x=>x.setAttribute('aria-pressed',x==t));drawTab()}
 if(e.target.id=='more'){all=!all;drawTab()}
});
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.matches('tr[data-c]'))e.target.click()});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',render);
render();report();
