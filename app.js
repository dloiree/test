// Warung Amar - frontend Supabase
(() => {
  const sb = window.sb;
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const rupiah = n => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(Number(n||0));
  const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmtDate = s => s ? new Date(s).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'}) : '-';
  const getCart = () => { try{return JSON.parse(localStorage.getItem('warung_amar_cart')||'{}')}catch{return {}} };
  const setCart = c => { localStorage.setItem('warung_amar_cart',JSON.stringify(c)); updateCartCount(); };
  const cartCount = () => Object.values(getCart()).reduce((a,b)=>a+Number(b||0),0);
  const updateCartCount = () => { ['#sidebarCartCount','#menuCartCount'].forEach(s=>{const el=$(s);if(el)el.textContent=cartCount()}) };
  const showMsg = (el,msg,type='danger') => {if(!el)return;el.className=`alert alert-${type}`;el.textContent=msg;el.classList.remove('d-none')};
  const hideMsg = el => {if(el)el.classList.add('d-none')};
  const getUser = async () => { const {data:{user}}=await sb.auth.getUser(); return user; };
  const getProfile = async uid => { const {data,error}=await sb.from('profiles').select('*').eq('id',uid).maybeSingle(); if(error)throw error; return data; };
  const guard = async () => {
    const path=location.pathname;
    const isAdmin=path.includes('/admin/');
    const publicPage=/\/(index|register)\.html$/.test(path) || path.endsWith('/');
    const user=await getUser();
    if(!user && !publicPage){location.replace(isAdmin?'../index.html':'index.html');return null}
    if(user && publicPage){try{const p=await getProfile(user.id);location.replace(p?.role==='admin'?'admin/dashboard.html':'dashboard.html')}catch{location.replace('dashboard.html')}return null}
    if(user){
      try{
        const profile=await getProfile(user.id);
        if(isAdmin && profile?.role!=='admin'){location.replace('../dashboard.html');return null}
        if(!isAdmin && profile?.role==='admin' && !publicPage){location.replace('admin/dashboard.html');return null}
        const name=profile?.nama_lengkap||user.email||'Pengguna';
        const h=$('#headerName');if(h)h.textContent=name;
        const avatar=$('#headerAvatar');if(avatar&&profile?.foto_profil)avatar.src=profile.foto_profil;
        const aw=$('#adminWelcome');if(aw)aw.textContent=name;
      }catch(e){console.error('Gagal memuat profil:',e)}
    }
    return user;
  };

  async function loadProducts(){
    const {data,error}=await sb.from('tb_produk').select('*,tb_kategori(nama_kategori)').neq('status_produk','nonaktif').order('created_at',{ascending:false});
    if(error)throw error;
    return (data||[]).map(p=>({...p,category:p.tb_kategori?.nama_kategori||'Food',name:p.nama_produk,price:Number(p.harga),image:p.gambar||'https://placehold.co/600x400/f4eee8/8b5e48?text=Warung+Amar',description:p.deskripsi||''}));
  }
  const productCard = p => `<article class="food-card"><img src="${esc(p.image)}" alt="${esc(p.name)}"><div class="food-card-body"><h4 class="food-card-title">${esc(p.name)}</h4><p class="food-card-desc">${esc(p.description)}</p><div class="food-card-foot"><span class="food-price">${rupiah(p.price)}</span><button class="food-add" data-add-cart="${p.id_produk}" ${p.status_produk==='habis'?'disabled':''}><i class="bi bi-plus-lg"></i> Add</button></div></div></article>`;
  async function renderHome(){
    const el=$('#featuredProducts');if(!el)return;
    const products=await loadProducts();el.innerHTML=products.slice(0,4).map(productCard).join('')||'<p>Belum ada menu.</p>';
  }
  async function renderMenu(){
    const products=await loadProducts();
    const groups={'Food':$('#foodProducts'),'Drinks':$('#drinkProducts'),'Side Dishes':$('#sideProducts')};
    Object.entries(groups).forEach(([cat,el])=>{if(el){const found=products.filter(p=>p.category.toLowerCase()===cat.toLowerCase());el.innerHTML=found.map(productCard).join('')||'<p class="food-subtitle">Belum ada menu.</p>'}});
    updateCartCount();
  }
  async function cartRows(){
    const cart=getCart(), ids=Object.keys(cart);
    if(!ids.length)return [];
    const {data,error}=await sb.from('tb_produk').select('*').in('id_produk',ids);
    if(error)throw error;
    return (data||[]).filter(p=>p.status_produk!=='nonaktif').map(p=>({...p,qty:Number(cart[p.id_produk]||0),price:Number(p.harga)})).filter(p=>p.qty>0);
  }
  async function renderCart(){
    const el=$('#cartContent');if(!el)return;
    const rows=await cartRows();
    if(!rows.length){el.innerHTML='<div class="food-empty"><i class="bi bi-bag fs-1"></i><h3>Cart kamu masih kosong</h3><p>Pilih makanan dan minuman favoritmu.</p><a href="menu.html" class="food-btn">Explore Menu</a></div>';$('#cartSubtotal').textContent=rupiah(0);$('#cartTotal').textContent=rupiah(0);$('#checkoutButton').disabled=true;return}
    const total=rows.reduce((a,p)=>a+p.price*p.qty,0);
    el.innerHTML=`<div class="table-responsive"><table class="food-table"><thead><tr><th>Product</th><th>Price</th><th>Quantity</th><th>Subtotal</th><th></th></tr></thead><tbody>${rows.map(p=>`<tr><td><div class="food-product"><img src="${esc(p.gambar||'https://placehold.co/100x80')}" alt=""><span>${esc(p.nama_produk)}</span></div></td><td>${rupiah(p.price)}</td><td><div class="qty-control"><button data-cart-dec="${p.id_produk}">−</button><span>${p.qty}</span><button data-cart-inc="${p.id_produk}">+</button></div></td><td class="fw-bold">${rupiah(p.price*p.qty)}</td><td><button class="btn btn-sm text-danger" data-cart-remove="${p.id_produk}"><i class="bi bi-trash"></i></button></td></tr>`).join('')}</tbody></table></div><a href="menu.html" class="mt-3 d-inline-block"><i class="bi bi-plus-circle"></i> Tambah menu lainnya</a>`;
    $('#cartSubtotal').textContent=rupiah(total);$('#cartTotal').textContent=rupiah(total);$('#checkoutButton').disabled=false;
  }
  async function renderPayment(){
    const rows=await cartRows();if(!rows.length){location.replace('cart.html');return}
    const total=rows.reduce((a,p)=>a+p.price*p.qty,0);
    $('#paymentSummary').innerHTML=rows.map(p=>`<div class="food-summary-line"><span>${esc(p.nama_produk)} × ${p.qty}</span><strong>${rupiah(p.price*p.qty)}</strong></div>`).join('')+`<div class="food-summary-line total"><span>Total</span><strong>${rupiah(total)}</strong></div>`;
    const radios=$$('input[name="payment_method"]');
    radios.forEach(r=>r.addEventListener('change',()=>$('#transferFields').classList.toggle('d-none',$('input[name="payment_method"]:checked').value!=='transfer')));
  }
  async function renderHistory(){
    const el=$('#historyContent');if(!el)return;
    const user=await getUser();
    const {data,error}=await sb.from('tb_pesanan').select('*,tb_detail_pesanan(*),tb_pembayaran(*)').eq('id_user',user.id).order('tanggal_pesanan',{ascending:false});
    if(error)throw error;
    if(!data?.length){el.innerHTML='<div class="food-empty"><i class="bi bi-clock-history fs-1"></i><h3>Belum ada pesanan</h3><p>Pesanan kamu akan muncul di sini.</p><a href="menu.html" class="food-btn">Lihat Menu</a></div>';return}
    el.innerHTML=data.map(o=>`<div class="border-bottom py-3"><div class="d-flex flex-wrap justify-content-between gap-2"><div><strong>${esc(o.kode_pesanan)}</strong><div class="small text-secondary">${fmtDate(o.tanggal_pesanan)}</div></div><span class="badge text-bg-${o.status_pesanan==='completed'?'success':o.status_pesanan==='cancelled'?'danger':'warning'}">${esc(o.status_pesanan)}</span></div><div class="mt-2 small">${(o.tb_detail_pesanan||[]).map(i=>`${esc(i.nama_produk)} × ${i.jumlah}`).join(' · ')}</div><div class="d-flex justify-content-between mt-2"><strong>${rupiah(o.total_harga)}</strong><a class="food-link" href="receipt.html?id=${o.id_pesanan}">Lihat struk →</a></div></div>`).join('');
  }
  async function renderReceipt(){
    const el=$('#receiptContent');if(!el)return;
    const id=new URLSearchParams(location.search).get('id');if(!id){el.textContent='Nomor pesanan tidak ditemukan.';return}
    const user=await getUser();
    const {data:o,error}=await sb.from('tb_pesanan').select('*,tb_detail_pesanan(*),tb_pembayaran(*)').eq('id_pesanan',id).eq('id_user',user.id).maybeSingle();
    if(error)throw error;if(!o){el.textContent='Pesanan tidak ditemukan.';return}
    const pay=Array.isArray(o.tb_pembayaran)?o.tb_pembayaran[0]:o.tb_pembayaran;
    $('#receiptStatus').textContent=pay?.status_pembayaran||'pending';
    el.innerHTML=`<div class="food-summary-line"><span>Order ID</span><strong>${esc(o.kode_pesanan)}</strong></div><div class="food-summary-line"><span>Tanggal</span><strong>${fmtDate(o.tanggal_pesanan)}</strong></div><div class="food-summary-line"><span>Metode Pembayaran</span><strong>${esc((pay?.metode_pembayaran||'-').toUpperCase())}</strong></div><hr><h6 class="fw-bold">Detail Pesanan</h6>${(o.tb_detail_pesanan||[]).map(i=>`<div class="food-summary-line"><span>${esc(i.nama_produk)} × ${i.jumlah}</span><strong>${rupiah(i.subtotal)}</strong></div>`).join('')}<hr><div class="food-summary-line"><span>Subtotal</span><strong>${rupiah(o.subtotal)}</strong></div><div class="food-summary-line total"><span>Total</span><strong>${rupiah(o.total_harga)}</strong></div>`;
  }
  async function renderProfile(){
    const form=$('#profileForm');if(!form)return;
    const user=await getUser(),p=await getProfile(user.id);
    ['nama_lengkap','email','tanggal_lahir','no_telp','alamat'].forEach(k=>{const f=form.elements[k];if(f)f.value=p?.[k]||user[k]||''});
    if(p?.foto_profil)$('#profilePhoto').src=p.foto_profil;
  }
  async function renderAdminDashboard(){
    const [products,orders]=await Promise.all([
      sb.from('tb_produk').select('id_produk',{count:'exact'}).neq('status_produk','nonaktif'),
      sb.from('tb_pesanan').select('id_pesanan,kode_pesanan,tanggal_pesanan,total_harga,status_pesanan,profiles(nama_lengkap)')
    ]);
    if(products.error)throw products.error;if(orders.error)throw orders.error;
    const list=orders.data||[];
    $('#statProducts').textContent=products.count||0;
    ['pending','processing','completed'].forEach(s=>$('#stat'+s[0].toUpperCase()+s.slice(1)).textContent=list.filter(o=>o.status_pesanan===s).length);
    $('#recentOrders').innerHTML=list.slice().sort((a,b)=>new Date(b.tanggal_pesanan)-new Date(a.tanggal_pesanan)).slice(0,6).map(o=>`<tr><td>${esc(o.kode_pesanan)}</td><td>${esc(o.profiles?.nama_lengkap||'-')}</td><td>${fmtDate(o.tanggal_pesanan)}</td><td>${rupiah(o.total_harga)}</td><td>${esc(o.status_pesanan)}</td><td><a class="admin-btn admin-btn-soft" href="order-list.html">Detail</a></td></tr>`).join('')||'<tr><td colspan="6">Belum ada pesanan.</td></tr>';
  }
  async function renderAdminProducts(){
    const tbody=$('#adminProducts');if(!tbody)return;
    const {data,error}=await sb.from('tb_produk').select('*,tb_kategori(nama_kategori)').order('created_at',{ascending:false});
    if(error)throw error;
    const draw=()=>{
      const q=($('#productSearch').value||'').toLowerCase(),st=$('#statusFilter').value;
      const rows=(data||[]).filter(p=>p.nama_produk.toLowerCase().includes(q)&&(!st||p.status_produk===st));
      tbody.innerHTML=rows.map(p=>`<tr><td><div class="admin-product"><img src="${esc(p.gambar||'https://placehold.co/100x80')}" alt=""><strong>${esc(p.nama_produk)}</strong></div></td><td>${esc(p.tb_kategori?.nama_kategori||'-')}</td><td>${rupiah(p.harga)}</td><td>${esc(p.status_produk)}</td><td><select class="form-select form-select-sm" data-product-status="${p.id_produk}"><option value="tersedia" ${p.status_produk==='tersedia'?'selected':''}>Tersedia</option><option value="habis" ${p.status_produk==='habis'?'selected':''}>Habis</option><option value="nonaktif" ${p.status_produk==='nonaktif'?'selected':''}>Nonaktif</option></select></td><td><a class="admin-btn admin-btn-soft" href="product-form.html?id=${p.id_produk}">Edit</a></td></tr>`).join('')||'<tr><td colspan="6">Produk tidak ditemukan.</td></tr>';
    };
    draw();$('#productSearch').addEventListener('input',draw);$('#statusFilter').addEventListener('change',draw);
  }
  async function renderAdminOrders(){
    const tbody=$('#adminOrders');if(!tbody)return;
    const {data,error}=await sb.from('tb_pesanan').select('*,profiles(nama_lengkap,email,no_telp),tb_pembayaran(*)').order('tanggal_pesanan',{ascending:false});
    if(error)throw error;
    const draw=()=>{
      const st=$('#orderStatusFilter').value;
      tbody.innerHTML=(data||[]).filter(o=>!st||o.status_pesanan===st).map(o=>{
        const pay=Array.isArray(o.tb_pembayaran)?o.tb_pembayaran[0]:o.tb_pembayaran;
        return `<tr><td>${esc(o.kode_pesanan)}</td><td>${esc(o.profiles?.nama_lengkap||'-')}</td><td>${esc(o.profiles?.email||'-')}</td><td>${fmtDate(o.tanggal_pesanan)}</td><td>${rupiah(o.total_harga)}</td><td>${esc(pay?.metode_pembayaran||'-')} / ${esc(pay?.status_pembayaran||'-')}</td><td>${esc(o.status_pesanan)}</td><td><button class="admin-btn admin-btn-soft" data-order-detail="${o.id_pesanan}">Detail</button></td></tr>`
      }).join('')||'<tr><td colspan="8">Tidak ada pesanan.</td></tr>';
    };
    draw();$('#orderStatusFilter').addEventListener('change',draw);
  }
  async function openOrderDetail(id){
    const {data:o,error}=await sb.from('tb_pesanan').select('*,profiles(nama_lengkap,email,no_telp),tb_detail_pesanan(*),tb_pembayaran(*)').eq('id_pesanan',id).single();
    if(error)throw error;
    const pay=Array.isArray(o.tb_pembayaran)?o.tb_pembayaran[0]:o.tb_pembayaran;
    const panel=$('#orderDetailPanel');panel.classList.remove('d-none');
    $('#orderDetailCode').textContent=o.kode_pesanan;
    $('#orderDetailItems').innerHTML=`<p>${esc(o.profiles?.nama_lengkap||'')} · ${esc(o.profiles?.email||'')}</p>${(o.tb_detail_pesanan||[]).map(i=>`<div class="food-summary-line"><span>${esc(i.nama_produk)} × ${i.jumlah}</span><strong>${rupiah(i.subtotal)}</strong></div>`).join('')}<hr><strong>Total: ${rupiah(o.total_harga)}</strong>`;
    const f=$('#orderStatusForm');f.elements.id_pesanan.value=o.id_pesanan;f.elements.status_pesanan.value=o.status_pesanan;f.elements.status_pembayaran.value=pay?.status_pembayaran||'pending';
    panel.scrollIntoView({behavior:'smooth',block:'start'});
  }
  async function initProductForm(){
    const form=$('#productForm');if(!form)return;
    const {data:cats,error}=await sb.from('tb_kategori').select('*').order('nama_kategori');if(error)throw error;
    $('#categorySelect').innerHTML='<option value="">Pilih kategori</option>'+(cats||[]).map(c=>`<option value="${c.id_kategori}">${esc(c.nama_kategori)}</option>`).join('');
    const id=new URLSearchParams(location.search).get('id');
    if(id){
      const {data:p,error:e}=await sb.from('tb_produk').select('*').eq('id_produk',id).single();if(e)throw e;
      form.elements.id_produk.value=p.id_produk;form.elements.nama_produk.value=p.nama_produk;form.elements.id_kategori.value=p.id_kategori;form.elements.harga.value=p.harga;form.elements.status_produk.value=p.status_produk;form.elements.deskripsi.value=p.deskripsi||'';
      $('#productFormTitle').textContent='Edit Menu';
      if(p.gambar){$('#productPreview').src=p.gambar;$('#productPreview').style.display='block'}
    }
  }

  document.addEventListener('click',async e=>{
    const add=e.target.closest('[data-add-cart]');if(add){const c=getCart(),id=add.dataset.addCart;c[id]=(c[id]||0)+1;setCart(c);add.innerHTML='<i class="bi bi-check2"></i> Added';setTimeout(()=>{add.innerHTML='<i class="bi bi-plus-lg"></i> Add'},900);return}
    const inc=e.target.closest('[data-cart-inc]'),dec=e.target.closest('[data-cart-dec]'),rem=e.target.closest('[data-cart-remove]');
    if(inc||dec||rem){const el=inc||dec||rem,id=el.dataset.cartInc||el.dataset.cartDec||el.dataset.cartRemove,c=getCart();if(inc)c[id]=(c[id]||0)+1;else if(dec){c[id]=(c[id]||0)-1;if(c[id]<=0)delete c[id]}else delete c[id];setCart(c);await renderCart();return}
    const detail=e.target.closest('[data-order-detail]');if(detail){try{await openOrderDetail(detail.dataset.orderDetail)}catch(err){alert(err.message)}}
  });
  document.addEventListener('click',async e=>{
    if(e.target.closest('[data-logout]')){await sb.auth.signOut();localStorage.removeItem('warung_amar_cart');location.href=location.pathname.includes('/admin/')?'../index.html':'index.html'}
  });
  $('#mobileSidebarToggle')?.addEventListener('click',()=>{document.body.classList.toggle('sidebar-open');document.body.classList.toggle('sidebar-open-mobile',document.body.classList.contains('sidebar-open'))});
  $('#sidebarOverlay')?.addEventListener('click',()=>{document.body.classList.remove('sidebar-open');document.body.classList.remove('sidebar-open-mobile')});

  $('#loginForm')?.addEventListener('submit',async e=>{
    e.preventDefault();const f=e.currentTarget,msg=$('#authMessage');hideMsg(msg);
    const {data,error}=await sb.auth.signInWithPassword({email:f.elements.email.value.trim(),password:f.elements.password.value});
    if(error){showMsg(msg,error.message);return}
    const p=await getProfile(data.user.id);location.href=p?.role==='admin'?'admin/dashboard.html':'dashboard.html';
  });
  $('#registerForm')?.addEventListener('submit',async e=>{
    e.preventDefault();const f=e.currentTarget,msg=$('#authMessage');hideMsg(msg);
    const {data,error}=await sb.auth.signUp({email:f.elements.email.value.trim(),password:f.elements.password.value,options:{data:{nama_lengkap:f.elements.nama_lengkap.value.trim()}}});
    if(error){showMsg(msg,error.message);return}
    if(data.user && data.session){
      await sb.from('profiles').update({tanggal_lahir:f.elements.tanggal_lahir.value,no_telp:f.elements.no_telp.value,alamat:f.elements.alamat.value}).eq('id',data.user.id);
      showMsg(msg,'Registrasi berhasil. Silakan masuk ke akun kamu.','success');
      setTimeout(()=>location.href='index.html',1300);
    }else showMsg(msg,'Registrasi berhasil. Periksa email untuk verifikasi, lalu login.','success');
  });
  $('#checkoutButton')?.addEventListener('click',()=>location.href='payment.html');
  $('#paymentForm')?.addEventListener('submit',async e=>{
    e.preventDefault();const f=e.currentTarget,msg=$('#paymentMessage');hideMsg(msg);
    try{
      const user=await getUser(),rows=await cartRows();if(!rows.length)throw new Error('Keranjang kosong.');
      const method=f.elements.payment_method.value,total=rows.reduce((a,p)=>a+p.price*p.qty,0);
      if(method==='transfer'){
        if(!f.elements.sender_name.value.trim()||!f.elements.sender_bank.value||!f.elements.sender_account.value.trim()||!f.elements.transfer_amount.value||!f.elements.transfer_reference.value.trim())throw new Error('Lengkapi seluruh data transfer bank.');
        if(Number(f.elements.transfer_amount.value)!==total)throw new Error('Nominal transfer harus sama dengan total pesanan.');
      }
      const code='WA-'+Date.now().toString().slice(-9);
      const {data:order,error:oe}=await sb.from('tb_pesanan').insert({kode_pesanan:code,id_user:user.id,subtotal:total,total_harga:total,status_pesanan:'pending'}).select().single();
      if(oe)throw oe;
      const detailRows=rows.map(p=>({id_pesanan:order.id_pesanan,id_produk:p.id_produk,nama_produk:p.nama_produk,harga:p.price,jumlah:p.qty,subtotal:p.price*p.qty}));
      const {error:de}=await sb.from('tb_detail_pesanan').insert(detailRows);if(de)throw de;
      const {error:pe}=await sb.from('tb_pembayaran').insert({id_pesanan:order.id_pesanan,metode_pembayaran:method,jumlah_bayar:total,status_pembayaran:method==='cash'?'unpaid':'pending',nama_pengirim:method==='transfer'?f.elements.sender_name.value:null,bank_pengirim:method==='transfer'?f.elements.sender_bank.value:null,rekening_pengirim:method==='transfer'?f.elements.sender_account.value:null,referensi_transfer:method==='transfer'?f.elements.transfer_reference.value:null});
      if(pe)throw pe;
      setCart({});location.href=`receipt.html?id=${order.id_pesanan}`;
    }catch(err){showMsg(msg,err.message||'Pesanan gagal disimpan.')}
  });
  $('#profileForm')?.addEventListener('submit',async e=>{
    e.preventDefault();const f=e.currentTarget,msg=$('#profileMessage');hideMsg(msg);
    try{
      const user=await getUser(),payload={nama_lengkap:f.elements.nama_lengkap.value.trim(),tanggal_lahir:f.elements.tanggal_lahir.value||null,no_telp:f.elements.no_telp.value.trim(),alamat:f.elements.alamat.value.trim()};
      const file=f.elements.foto.files[0];
      if(file){
        if(file.size>3*1024*1024)throw new Error('Ukuran foto maksimal 3 MB.');
        const ext=file.name.split('.').pop().toLowerCase(),path=`${user.id}/${Date.now()}.${ext}`;
        const {error:up}=await sb.storage.from('profiles').upload(path,file,{upsert:true});if(up)throw up;
        payload.foto_profil=sb.storage.from('profiles').getPublicUrl(path).data.publicUrl;
      }
      const {error}=await sb.from('profiles').update(payload).eq('id',user.id);if(error)throw error;
      if(payload.foto_profil)$('#profilePhoto').src=payload.foto_profil;
      showMsg(msg,'Profil berhasil diperbarui.','success');
    }catch(err){showMsg(msg,err.message)}
  });
  $('#productForm')?.addEventListener('submit',async e=>{
    e.preventDefault();const f=e.currentTarget;
    try{
      const payload={nama_produk:f.elements.nama_produk.value.trim(),id_kategori:Number(f.elements.id_kategori.value),harga:Number(f.elements.harga.value),status_produk:f.elements.status_produk.value,deskripsi:f.elements.deskripsi.value.trim()};
      const file=f.elements.gambar.files[0];
      if(file){
        if(file.size>3*1024*1024)throw new Error('Ukuran gambar maksimal 3 MB.');
        const ext=file.name.split('.').pop().toLowerCase(),path=`${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const {error:up}=await sb.storage.from('products').upload(path,file,{upsert:true});if(up)throw up;
        payload.gambar=sb.storage.from('products').getPublicUrl(path).data.publicUrl;
      }
      const id=f.elements.id_produk.value;
      const result=id?await sb.from('tb_produk').update(payload).eq('id_produk',id):await sb.from('tb_produk').insert(payload);
      if(result.error)throw result.error;location.href='products.html';
    }catch(err){alert(err.message)}
  });
  document.addEventListener('change',async e=>{
    const el=e.target.closest('[data-product-status]');if(!el)return;
    const {error}=await sb.from('tb_produk').update({status_produk:el.value}).eq('id_produk',el.dataset.productStatus);
    if(error){alert(error.message);location.reload()}
  });
  $('#orderStatusForm')?.addEventListener('submit',async e=>{
    e.preventDefault();const f=e.currentTarget,id=f.elements.id_pesanan.value;
    const {error:oe}=await sb.from('tb_pesanan').update({status_pesanan:f.elements.status_pesanan.value}).eq('id_pesanan',id);
    if(oe){alert(oe.message);return}
    const {error:pe}=await sb.from('tb_pembayaran').update({status_pembayaran:f.elements.status_pembayaran.value}).eq('id_pesanan',id);
    if(pe){alert(pe.message);return}
    alert('Status pesanan berhasil diperbarui.');location.reload();
  });

  document.addEventListener('DOMContentLoaded',async()=>{
    updateCartCount();
    try{
      const user=await guard();
      if(!user && !location.pathname.endsWith('index.html')&&!location.pathname.endsWith('register.html')&&!location.pathname.endsWith('/'))return;
      const path=location.pathname;
      if(path.endsWith('/dashboard.html')&&!path.includes('/admin/'))await renderHome();
      if(path.endsWith('/menu.html'))await renderMenu();
      if(path.endsWith('/cart.html'))await renderCart();
      if(path.endsWith('/payment.html'))await renderPayment();
      if(path.endsWith('/history.html'))await renderHistory();
      if(path.endsWith('/receipt.html'))await renderReceipt();
      if(path.endsWith('/profile.html'))await renderProfile();
      if(path.endsWith('/admin/dashboard.html'))await renderAdminDashboard();
      if(path.endsWith('/admin/products.html'))await renderAdminProducts();
      if(path.endsWith('/admin/product-form.html'))await initProductForm();
      if(path.endsWith('/admin/order-list.html'))await renderAdminOrders();
      // Highlight current sidebar link without changing its layout.
      $$('a.nav-link').forEach(a=>{if(a.href===location.href)a.classList.add('active')});
    }catch(err){console.error(err);const msg=$('#authMessage')||$('#paymentMessage');if(msg)showMsg(msg,err.message||'Terjadi kesalahan.');}
  });
})();
