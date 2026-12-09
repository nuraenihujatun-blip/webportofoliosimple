
let peserta=JSON.parse(localStorage.getItem('pesertaKegiatan')||'[]');
const $=id=>document.getElementById(id);
function render(){
 $('total').textContent=peserta.length;
 $('pending').textContent=peserta.filter(p=>p.status==='Menunggu').length;
 $('daftar').innerHTML=peserta.map((p,i)=>`<tr><td><b>${esc(p.nama)}</b><br><small>${esc(p.email)}</small></td><td>${esc(p.nim)}</td><td>${esc(p.kegiatan)}</td><td><span class="status ${p.status==='Diterima'?'good':'wait'}">${p.status}</span></td><td><button class="text-btn" onclick="ubahStatus(${i})">Konfirmasi</button> <button class="text-btn danger" onclick="hapus(${i})">Hapus</button></td></tr>`).join('')||'<tr><td colspan="5">Belum ada pendaftar.</td></tr>';
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
window.ubahStatus=i=>{peserta[i].status='Diterima';save();};
window.hapus=i=>{if(confirm('Hapus pendaftar ini?')){peserta.splice(i,1);save();}};
function save(){localStorage.setItem('pesertaKegiatan',JSON.stringify(peserta));render();}
$('formDaftar').addEventListener('submit',e=>{e.preventDefault();peserta.unshift({nama:$('nama').value.trim(),nim:$('nim').value.trim(),email:$('email').value.trim(),kegiatan:$('kegiatan').value,status:'Menunggu'});save();e.target.reset();alert('Pendaftaran berhasil disimpan.');});
render();
