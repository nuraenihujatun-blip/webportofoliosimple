let transaksi=JSON.parse(localStorage.getItem('moneyFlowData')||'[]');
const el=id=>document.getElementById(id);
const rupiah=n=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n);
function simpan(){localStorage.setItem('moneyFlowData',JSON.stringify(transaksi));render();}
function render(){
 const masuk=transaksi.filter(t=>t.jenis==='masuk').reduce((s,t)=>s+t.nominal,0);
 const keluar=transaksi.filter(t=>t.jenis==='keluar').reduce((s,t)=>s+t.nominal,0);
 el('saldo').textContent=rupiah(masuk-keluar);el('pemasukan').textContent=rupiah(masuk);el('pengeluaran').textContent=rupiah(keluar);
 const q=el('cari').value.toLowerCase();
 const data=transaksi.map((t,i)=>({...t,index:i})).filter(t=>(t.nama+' '+t.kategori).toLowerCase().includes(q));
 el('daftar').innerHTML=data.map(t=>`<tr><td><b>${aman(t.nama)}</b></td><td>${aman(t.kategori)}</td><td>${t.tanggal}</td><td class="${t.jenis==='masuk'?'amount-in':'amount-out'}">${t.jenis==='masuk'?'+':'−'} ${rupiah(t.nominal)}</td><td><button class="delete" onclick="hapus(${t.index})">Hapus</button></td></tr>`).join('');
 el('kosong').hidden=data.length>0;
}
function aman(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
window.hapus=i=>{if(confirm('Hapus transaksi ini?')){transaksi.splice(i,1);simpan();}};
el('formTransaksi').addEventListener('submit',e=>{e.preventDefault();const nominal=Number(el('nominal').value);if(!Number.isSafeInteger(nominal)||nominal<=0){alert('Nominal harus berupa angka bulat lebih dari 0.');return;}transaksi.unshift({nama:el('nama').value.trim(),jenis:el('jenis').value,kategori:el('kategori').value,nominal,tanggal:new Intl.DateTimeFormat('id-ID',{day:'2-digit',month:'short',year:'numeric'}).format(new Date())});simpan();e.target.reset();});
el('cari').addEventListener('input',render);render();