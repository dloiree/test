-- Jalankan satu kali di database `test` untuk membuat kategori dan mengisi menu contoh.
-- Data ini diambil dari daftar menu contoh yang sebelumnya ada di order_helper.php.

INSERT INTO tb_kategori (nama_kategori, deskripsi)
SELECT 'Food', 'Makanan utama' WHERE NOT EXISTS (SELECT 1 FROM tb_kategori WHERE LOWER(nama_kategori) = 'food');
INSERT INTO tb_kategori (nama_kategori, deskripsi)
SELECT 'Drinks', 'Minuman' WHERE NOT EXISTS (SELECT 1 FROM tb_kategori WHERE LOWER(nama_kategori) = 'drinks');
INSERT INTO tb_kategori (nama_kategori, deskripsi)
SELECT 'Side Dishes', 'Makanan pendamping' WHERE NOT EXISTS (SELECT 1 FROM tb_kategori WHERE LOWER(nama_kategori) = 'side dishes');

INSERT INTO tb_produk (id_kategori,nama_produk,deskripsi,harga,gambar,status_produk)
SELECT k.id_kategori,'Classic Beef Burger','Beef patty, lettuce, tomato, cheese, house sauce.',38000,'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=80','tersedia'
FROM tb_kategori k WHERE LOWER(k.nama_kategori)='food' AND NOT EXISTS (SELECT 1 FROM tb_produk p WHERE p.nama_produk='Classic Beef Burger');
INSERT INTO tb_produk (id_kategori,nama_produk,deskripsi,harga,gambar,status_produk)
SELECT k.id_kategori,'Creamy Mushroom Pasta','Pasta dengan saus krim, jamur, dan parmesan.',42000,'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=700&q=80','tersedia'
FROM tb_kategori k WHERE LOWER(k.nama_kategori)='food' AND NOT EXISTS (SELECT 1 FROM tb_produk p WHERE p.nama_produk='Creamy Mushroom Pasta');
INSERT INTO tb_produk (id_kategori,nama_produk,deskripsi,harga,gambar,status_produk)
SELECT k.id_kategori,'Grilled Chicken Salad','Ayam panggang dengan sayuran segar.',35000,'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=700&q=80','tersedia'
FROM tb_kategori k WHERE LOWER(k.nama_kategori)='food' AND NOT EXISTS (SELECT 1 FROM tb_produk p WHERE p.nama_produk='Grilled Chicken Salad');
INSERT INTO tb_produk (id_kategori,nama_produk,deskripsi,harga,gambar,status_produk)
SELECT k.id_kategori,'Chicken Ramen','Kuah gurih dengan mie, ayam, dan telur.',40000,'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=700&q=80','tersedia'
FROM tb_kategori k WHERE LOWER(k.nama_kategori)='food' AND NOT EXISTS (SELECT 1 FROM tb_produk p WHERE p.nama_produk='Chicken Ramen');

INSERT INTO tb_produk (id_kategori,nama_produk,deskripsi,harga,gambar,status_produk)
SELECT k.id_kategori,'Iced Lychee Tea','Teh segar dengan aroma dan rasa leci.',18000,'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=700&q=80','tersedia'
FROM tb_kategori k WHERE LOWER(k.nama_kategori)='drinks' AND NOT EXISTS (SELECT 1 FROM tb_produk p WHERE p.nama_produk='Iced Lychee Tea');
INSERT INTO tb_produk (id_kategori,nama_produk,deskripsi,harga,gambar,status_produk)
SELECT k.id_kategori,'Iced Coffee','Kopi susu dingin dengan rasa seimbang.',22000,'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=80','tersedia'
FROM tb_kategori k WHERE LOWER(k.nama_kategori)='drinks' AND NOT EXISTS (SELECT 1 FROM tb_produk p WHERE p.nama_produk='Iced Coffee');
INSERT INTO tb_produk (id_kategori,nama_produk,deskripsi,harga,gambar,status_produk)
SELECT k.id_kategori,'Strawberry Smoothie','Smoothie stroberi yang creamy dan dingin.',25000,'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=700&q=80','tersedia'
FROM tb_kategori k WHERE LOWER(k.nama_kategori)='drinks' AND NOT EXISTS (SELECT 1 FROM tb_produk p WHERE p.nama_produk='Strawberry Smoothie');

INSERT INTO tb_produk (id_kategori,nama_produk,deskripsi,harga,gambar,status_produk)
SELECT k.id_kategori,'Crispy French Fries','Kentang goreng renyah dengan bumbu gurih.',20000,'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=700&q=80','tersedia'
FROM tb_kategori k WHERE LOWER(k.nama_kategori)='side dishes' AND NOT EXISTS (SELECT 1 FROM tb_produk p WHERE p.nama_produk='Crispy French Fries');
INSERT INTO tb_produk (id_kategori,nama_produk,deskripsi,harga,gambar,status_produk)
SELECT k.id_kategori,'Cheese Toast','Roti panggang dengan keju leleh.',19000,'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=700&q=80','tersedia'
FROM tb_kategori k WHERE LOWER(k.nama_kategori)='side dishes' AND NOT EXISTS (SELECT 1 FROM tb_produk p WHERE p.nama_produk='Cheese Toast');
