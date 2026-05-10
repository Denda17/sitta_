// Fungsi untuk menampilkan notifikasi
function showNotification(message, type = 'success') {
  // Buat elemen pembungkus (container) jika belum tersedia
  let container = document.querySelector('.notification-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'notification-container';
    document.body.appendChild(container);
  }

  const notif = document.createElement('div');
  notif.className = `notification ${type}`;
  notif.innerHTML = `
    <span>${message}</span>
  `;

  container.appendChild(notif);

  // Hilangkan notifikasi setelah 3 detik
  setTimeout(() => {
    notif.style.opacity = '0';
    notif.style.transform = 'translateX(100%)';
    setTimeout(() => notif.remove(), 300);
  }, 3000);
}

// Fungsi untuk menampilkan popup (modal)
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add('active');
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove('active');
}

// Tutup popup jika pengguna mengklik area di luar modal
document.addEventListener('click', function (e) {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('active');
  }
});

// Fungsi untuk menangani proses login
function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  // Periksa kecocokan kredensial dengan dataPengguna dari data.js
  if (typeof dataPengguna !== 'undefined') {
    const user = dataPengguna.find(u => u.email === email && u.password === password);
    if (user) {
      // Simpan nama dan peran (role) pengguna ke localStorage
      localStorage.setItem('user_name', user.nama);
      localStorage.setItem('user_role', user.role);
      window.location.href = 'dashboard.html';
    } else {
      showNotification('Email/Password yang anda masukkan salah', 'error');
    }
  } else {
    showNotification('Data pengguna tidak ditemukan.', 'error');
  }
}

// Simulasi pengiriman form (misalnya untuk fitur lupa password)
function mockSubmit(event, modalId, successMessage) {
  event.preventDefault();
  closeModal(modalId);
  showNotification(successMessage, 'success');
}

// Atur ucapan selamat berdasarkan waktu saat ini pada halaman utama
function setGreeting() {
  const greetingEl = document.getElementById('greeting');
  if (!greetingEl) return;

  const hour = new Date().getHours();
  let greetingText = 'Selamat Pagi';

  if (hour >= 11 && hour < 15) {
    greetingText = 'Selamat Siang';
  } else if (hour >= 15 && hour < 18) {
    greetingText = 'Selamat Sore';
  } else if (hour >= 18 || hour < 4) {
    greetingText = 'Selamat Malam';
  }

  const userName = localStorage.getItem('user_name') || 'Mahasiswa';
  greetingEl.textContent = `${greetingText}, ${userName}!`;
}

// Fungsi untuk mencari status pengiriman berdasarkan nomor DO
function searchDO(event) {
  event.preventDefault();
  const doInput = document.getElementById('doNumber').value.trim();
  const resultContainer = document.getElementById('trackingResult');
  const errorContainer = document.getElementById('trackingError');

  // Sembunyikan kontainer hasil dan error terlebih dahulu
  resultContainer.classList.add('hidden');
  if (errorContainer) errorContainer.classList.add('hidden');

  if (!doInput) return;

  if (typeof dataTracking !== 'undefined') {
    const trackingData = dataTracking[doInput];

    if (trackingData) {
      // Tampilkan informasi detail pengiriman
      document.getElementById('resName').textContent = trackingData.nama;
      document.getElementById('resStatus').textContent = trackingData.status;
      document.getElementById('resExpedition').textContent = trackingData.ekspedisi;
      document.getElementById('resDate').textContent = trackingData.tanggalKirim;
      document.getElementById('resPackage').textContent = trackingData.paket;
      document.getElementById('resTotal').textContent = trackingData.total;

      // Tampilkan riwayat perjalanan pengiriman (timeline)
      const timelineContainer = document.getElementById('timelineContainer');
      timelineContainer.innerHTML = ''; // Kosongkan data sebelumnya

      trackingData.perjalanan.forEach(p => {
        const item = document.createElement('div');
        item.className = 'timeline-item';
        item.innerHTML = `
          <div class="timeline-marker"></div>
          <div class="timeline-content">
            <div class="timeline-date">${p.waktu}</div>
            <p>${p.keterangan}</p>
          </div>
        `;
        timelineContainer.appendChild(item);
      });

      resultContainer.classList.remove('hidden');
    } else {
      // Jika nomor resi tidak ditemukan
      if (errorContainer) {
        errorContainer.classList.remove('hidden');
      } else {
        showNotification(`Nomor DO ${doInput} tidak ditemukan.`, 'error');
      }
    }
  }
}

function loadStok() {
  const tableBody = document.getElementById('stokTableBody');
  if (!tableBody) return;

  if (typeof dataBahanAjar !== 'undefined') {
    renderStokTable(dataBahanAjar);
  }
}

// Memuat data riwayat transaksi
function loadHistori() {
  const tableBody = document.getElementById('historiTableBody');
  if (!tableBody) return;

  const userRole = localStorage.getItem('user_role');
  const userName = localStorage.getItem('user_name');

  if (typeof dataTracking !== 'undefined') {
    tableBody.innerHTML = '';
    let rowCount = 0;

    // Konversi objek ke array agar mudah diiterasi
    const keys = Object.keys(dataTracking);
    keys.forEach(key => {
      const item = dataTracking[key];

      // Tampilkan semua data untuk Admin, atau hanya data milik sendiri untuk pengguna lain
      if (userRole !== 'Administrator' && item.nama !== userName) {
        return;
      }

      rowCount++;
      const tr = document.createElement('tr');

      let statusBadge = '';
      if (item.status === 'Dalam Perjalanan') {
        statusBadge = '<span class="badge" style="background: rgba(241, 196, 15, 0.2); color: #d4ac0d;">Dalam Perjalanan</span>';
      } else if (item.status === 'Dikirim') {
        statusBadge = '<span class="badge badge-success">Selesai Dikirim</span>';
      } else {
        statusBadge = `<span class="badge">${item.status}</span>`;
      }

      let actionCol = '';
      if (userRole === 'Administrator') {
        actionCol = `
          <td style="white-space: nowrap; text-align: right; width: 60px;">
            <button class="btn btn-sm" style="width: auto; background-color: #dc3545; color: #fff; border: none; padding: 6px 10px; border-radius: 4px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center;" onclick="deleteHistori('${key}')" title="Hapus">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
                <path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
              </svg>
            </button>
          </td>
        `;
      }

      tr.innerHTML = `
        <td><strong>${item.nomorDO || key}</strong></td>
        <td>${item.nama}</td>
        <td>${item.ekspedisi}</td>
        <td>${item.tanggalKirim}</td>
        <td>${item.total}</td>
        <td>${statusBadge}</td>
        ${actionCol}
      `;
      tableBody.appendChild(tr);
    });

    if (rowCount === 0) {
      const colSpan = userRole === 'Administrator' ? 7 : 6;
      const tr = document.createElement('tr');
      tr.innerHTML = `<td colspan="${colSpan}" style="text-align: center; color: var(--text-muted); padding: 2.5rem;">Belum ada data transaksi</td>`;
      tableBody.appendChild(tr);
    }
  }
}

function renderStokTable(dataArray) {
  const tableBody = document.getElementById('stokTableBody');
  tableBody.innerHTML = ''; // Kosongkan isi tabel sebelumnya

  const userRole = localStorage.getItem('user_role');

  dataArray.forEach(item => {
    const tr = document.createElement('tr');

    let actionCol = '';
    if (userRole === 'Administrator') {
      actionCol = `
        <td style="white-space: nowrap; text-align: right; width: 100px;">
          <button class="btn btn-sm" style="width: auto; background-color: #ffc107; color: #000; border: none; padding: 6px 10px; border-radius: 4px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center;" onclick="editStok('${item.kodeBarang}')" title="Edit">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
              <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168l10-10zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207 11.207 2.5zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293l6.5-6.5zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325z"/>
            </svg>
          </button>
          <button class="btn btn-sm" style="width: auto; background-color: #dc3545; color: #fff; border: none; padding: 6px 10px; border-radius: 4px; cursor: pointer; margin-left: 4px; display: inline-flex; align-items: center; justify-content: center;" onclick="deleteStok('${item.kodeBarang}')" title="Hapus">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
              <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
              <path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
            </svg>
          </button>
        </td>
      `;
    }

    let badgeClass = item.jenisBarang === 'Baru' ? 'badge badge-new' : 'badge';

    tr.innerHTML = `
      <td><a href="#" onclick="showDetail('${item.kodeBarang}'); return false;" class="text-primary" style="font-weight: 600; text-decoration: underline;">${item.kodeBarang}</a></td>
      <td>${item.namaBarang}</td>
      <td><span class="${badgeClass}">${item.jenisBarang}</span></td>
      <td>${item.edisi}</td>
      <td><strong>${item.stok}</strong></td>
      <td>${item.kodeLokasi}</td>
      ${actionCol}
    `;
    tableBody.appendChild(tr);
  });
}

function showDetail(kodeBarang) {
  if (typeof dataBahanAjar === 'undefined') return;

  const item = dataBahanAjar.find(b => b.kodeBarang === kodeBarang);
  if (item) {
    document.getElementById('detailTitle').textContent = item.namaBarang;
    document.getElementById('detailJenis').textContent = item.jenisBarang;
    document.getElementById('detailKode').textContent = item.kodeBarang;
    document.getElementById('detailEdisi').textContent = item.edisi || '-';
    document.getElementById('detailStok').textContent = item.stok;
    document.getElementById('detailLokasi').textContent = item.kodeLokasi;

    const coverImg = document.getElementById('detailCover');
    if (item.cover) {
      coverImg.src = item.cover;
      coverImg.style.display = 'block';
    } else {
      // Tampilkan gambar default jika cover tidak tersedia
      coverImg.src = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%22200%22%20height%3D%22280%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20280%22%20preserveAspectRatio%3D%22none%22%3E%3Cdefs%3E%3Cstyle%20type%3D%22text%2Fcss%22%3E%23holder_18e0df%20text%20%7B%20fill%3A%23999%3Bfont-weight%3Anormal%3Bfont-family%3Avar(--bs-font-sans-serif)%2C%20sans-serif%3Bfont-size%3A14pt%20%7D%20%3C%2Fstyle%3E%3C%2Fdefs%3E%3Cg%20id%3D%22holder_18e0df%22%3E%3Crect%20width%3D%22200%22%20height%3D%22280%22%20fill%3D%22%23e0e6ed%22%3E%3C%2Frect%3E%3Cg%3E%3Ctext%20x%3D%2250%22%20y%3D%22145%22%3ENo%20Image%3C%2Ftext%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E';
    }

    openModal('detailModal');
  }
}

function addStokRow(event) {
  event.preventDefault();

  // Ambil nilai dari input form
  const kodeBarang = document.getElementById('inputKodeBarang').value;
  const namaBarang = document.getElementById('inputNamaBarang').value;
  const edisi = document.getElementById('inputEdisi').value || '-';
  const stok = document.getElementById('inputStok').value;
  const lokasi = document.getElementById('inputLokasi').value;
  const fileInput = document.getElementById('inputFileCover');

  // Validasi agar input tidak boleh kosong
  if (!kodeBarang || !namaBarang || !stok) {
    showNotification('Lengkapi data terlebih dahulu', 'error');
    return;
  }

  const saveStok = (coverUrl) => {
    // Tambahkan data baru ke array dataBahanAjar
    if (typeof dataBahanAjar !== 'undefined') {
      dataBahanAjar.unshift({
        kodeBarang: kodeBarang,
        namaBarang: namaBarang,
        jenisBarang: 'Baru',
        edisi: edisi,
        stok: stok,
        kodeLokasi: lokasi,
        cover: coverUrl // Jika kosong, gambar default akan ditampilkan
      });
      renderStokTable(dataBahanAjar);
    }

    // Kosongkan form input setelah data berhasil ditambahkan
    document.getElementById('formAddStok').reset();
    showNotification('Stok berhasil ditambahkan', 'success');
  };

  if (fileInput && fileInput.files && fileInput.files[0]) {
    const reader = new FileReader();
    reader.onload = function (e) {
      saveStok(e.target.result);
    };
    reader.readAsDataURL(fileInput.files[0]);
  } else {
    saveStok('');
  }
}

let currentEditKode = null;

function editStok(kodeBarang) {
  if (typeof dataBahanAjar === 'undefined') return;
  const item = dataBahanAjar.find(b => b.kodeBarang === kodeBarang);
  if (item) {
    currentEditKode = kodeBarang;
    document.getElementById('editKodeBarang').value = item.kodeBarang;
    document.getElementById('editNamaBarang').value = item.namaBarang;
    document.getElementById('editEdisi').value = item.edisi === '-' ? '' : item.edisi;
    document.getElementById('editStok').value = item.stok;
    document.getElementById('editLokasi').value = item.kodeLokasi || '';

    openModal('editStokModal');
  }
}

function updateStokRow(event) {
  event.preventDefault();

  if (!currentEditKode) return;

  if (typeof dataBahanAjar !== 'undefined') {
    const item = dataBahanAjar.find(b => b.kodeBarang === currentEditKode);
    if (item) {
      item.kodeBarang = document.getElementById('editKodeBarang').value;
      item.namaBarang = document.getElementById('editNamaBarang').value;
      item.edisi = document.getElementById('editEdisi').value || '-';
      item.stok = document.getElementById('editStok').value;
      item.kodeLokasi = document.getElementById('editLokasi').value;

      renderStokTable(dataBahanAjar);
      closeModal('editStokModal');
      showNotification('Stok berhasil diperbarui', 'success');
    }
  }
}

function deleteStok(kodeBarang) {
  if (confirm(`Apakah Anda yakin ingin menghapus bahan ajar dengan kode ${kodeBarang}?`)) {
    if (typeof dataBahanAjar !== 'undefined') {
      const index = dataBahanAjar.findIndex(b => b.kodeBarang === kodeBarang);
      if (index > -1) {
        dataBahanAjar.splice(index, 1);
        renderStokTable(dataBahanAjar);
        showNotification('Bahan ajar berhasil dihapus', 'success');
      }
    }
  }
}

function deleteHistori(key) {
  if (confirm(`Apakah Anda yakin ingin menghapus histori pengiriman dengan DO ${key}?`)) {
    if (typeof dataTracking !== 'undefined') {
      if (dataTracking[key]) {
        delete dataTracking[key];
        loadHistori();
        showNotification('Histori transaksi berhasil dihapus', 'success');
      }
    }
  }
}

// Eksekusi saat seluruh elemen DOM selesai dimuat
document.addEventListener('DOMContentLoaded', () => {
  setGreeting();

  // Mengatur hak akses berdasarkan peran pengguna
  const userRole = localStorage.getItem('user_role');

  // Tambahkan kolom Aksi khusus untuk akun Administrator
  if (userRole === 'Administrator') {
    const thead = document.querySelector('.table thead tr');
    if (thead && !document.getElementById('colAksi')) {
      const th = document.createElement('th');
      th.id = 'colAksi';
      th.textContent = 'Aksi';
      thead.appendChild(th);
    }
  }

  if (typeof loadStok === 'function' && document.getElementById('stokTableBody')) {
    loadStok();
  }

  if (typeof loadHistori === 'function' && document.getElementById('historiTableBody')) {
    loadHistori();
  }

  // Sembunyikan tombol Tambah Stok jika pengguna bukan Administrator
  const btnAddStok = document.getElementById('btnAddStok');
  if (btnAddStok && userRole !== 'Administrator') {
    btnAddStok.style.display = 'none';
  }

  // Sembunyikan menu dan panel Laporan untuk pengguna biasa
  if (userRole !== 'Administrator') {
    const navLaporan = document.getElementById('navLaporan');
    if (navLaporan) navLaporan.style.display = 'none';

    const cardLaporan = document.getElementById('cardLaporan');
    if (cardLaporan) cardLaporan.style.display = 'none';
  }
});
