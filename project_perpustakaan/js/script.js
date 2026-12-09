(() => {
  "use strict";

  const STORAGE_KEY = "sipus_hujatun_v1";
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));

  const todayISO = () => {
    const d = new Date();
    const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  };
  const addDays = (dateString, days) => {
    const date = new Date(`${dateString}T00:00:00`);
    date.setDate(date.getDate() + days);
    return date.toISOString().slice(0, 10);
  };
  const formatDate = (value) => {
    if (!value) return "-";
    return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
  };
  const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);

  const defaultData = {
    books: [
      { id: "b1", code: "BK-001", title: "Dasar-Dasar Sistem Informasi", author: "Tata Sutabri", category: "Teknologi", stock: 4 },
      { id: "b2", code: "BK-002", title: "Pengantar Teknologi Informasi", author: "Abdul Kadir", category: "Teknologi", stock: 3 },
      { id: "b3", code: "BK-003", title: "Manajemen Perpustakaan", author: "Sutarno NS", category: "Pendidikan", stock: 2 }
    ],
    members: [
      { id: "m1", name: "Alya Putri", nim: "2301001", email: "alya@example.com", phone: "081234567801" },
      { id: "m2", name: "Rizky Pratama", nim: "2301002", email: "rizky@example.com", phone: "081234567802" }
    ],
    loans: []
  };

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultData);
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.books) || !Array.isArray(parsed.members) || !Array.isArray(parsed.loans)) {
        throw new Error("Format data tidak valid");
      }
      return parsed;
    } catch (error) {
      console.warn("Data SIPUS tidak dapat dibaca. Menggunakan data awal.", error);
      return structuredClone(defaultData);
    }
  }

  let data = loadData();

  function saveData() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      renderAll();
      return true;
    } catch (error) {
      showToast("Data gagal disimpan. Periksa ruang penyimpanan browser.");
      return false;
    }
  }

  function showToast(message) {
    $("#toastMessage").textContent = message;
    bootstrap.Toast.getOrCreateInstance($("#appToast"), { delay: 2800 }).show();
  }

  function openModal(id) {
    const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById(id));
    modal.show();
  }
  function closeModal(id) {
    bootstrap.Modal.getOrCreateInstance(document.getElementById(id)).hide();
  }
  function resetForm(formId) {
    document.getElementById(formId).reset();
    const hidden = document.querySelector(`#${formId} input[type="hidden"]`);
    if (hidden) hidden.value = "";
  }

  function navigate(page) {
    const validPages = ["dashboard", "books", "members", "loans", "reports"];
    if (!validPages.includes(page)) page = "dashboard";
    $$(".page-section").forEach(section => section.classList.toggle("active", section.id === `page-${page}`));
    $$(".side-nav .nav-link").forEach(link => link.classList.toggle("active", link.dataset.page === page));
    const titles = { dashboard: "Dashboard", books: "Data Buku", members: "Data Anggota", loans: "Peminjaman", reports: "Laporan" };
    $("#pageTitle").textContent = titles[page];
    history.replaceState(null, "", `#${page}`);
    $("#sidebar").classList.remove("open");
  }

  function renderDashboard() {
    const activeLoans = data.loans.filter(loan => loan.status === "Dipinjam");
    const returnedLoans = data.loans.filter(loan => loan.status === "Dikembalikan");
    $("#statBooks").textContent = data.books.length;
    $("#statMembers").textContent = data.members.length;
    $("#statBorrowed").textContent = activeLoans.length;
    $("#statReturned").textContent = returnedLoans.length;

    const recent = [...data.loans].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
    $("#recentLoans").innerHTML = recent.map(loan => `
      <tr>
        <td><strong>${escapeHTML(loan.memberName)}</strong></td>
        <td>${escapeHTML(loan.bookTitle)}</td>
        <td>${formatDate(loan.loanDate)}</td>
        <td>${statusBadge(loan.status)}</td>
      </tr>`).join("");
    $("#recentEmpty").classList.toggle("d-none", recent.length > 0);
  }

  function statusBadge(status) {
    return status === "Dikembalikan"
      ? '<span class="badge-status status-returned">Dikembalikan</span>'
      : '<span class="badge-status status-borrowed">Dipinjam</span>';
  }

  function renderBooks() {
    const query = ($("#bookSearch").value || "").trim().toLowerCase();
    const rows = data.books.filter(book => [book.code, book.title, book.author, book.category].some(v => String(v).toLowerCase().includes(query)));
    $("#booksTable").innerHTML = rows.map(book => `
      <tr>
        <td><strong>${escapeHTML(book.code)}</strong></td>
        <td>${escapeHTML(book.title)}</td>
        <td>${escapeHTML(book.author)}</td>
        <td>${escapeHTML(book.category)}</td>
        <td><strong>${book.stock}</strong></td>
        <td>
          <button class="action-btn" data-edit-book="${escapeHTML(book.id)}" aria-label="Edit buku"><i class="bi bi-pencil"></i></button>
          <button class="action-btn delete" data-delete-book="${escapeHTML(book.id)}" aria-label="Hapus buku"><i class="bi bi-trash"></i></button>
        </td>
      </tr>`).join("");
    $("#bookCount").textContent = `${rows.length} buku`;
    $("#booksEmpty").classList.toggle("d-none", rows.length > 0);
  }

  function renderMembers() {
    const query = ($("#memberSearch").value || "").trim().toLowerCase();
    const rows = data.members.filter(member => [member.name, member.nim, member.email, member.phone].some(v => String(v).toLowerCase().includes(query)));
    $("#membersTable").innerHTML = rows.map(member => `
      <tr>
        <td><strong>${escapeHTML(member.id.toUpperCase())}</strong></td>
        <td>${escapeHTML(member.name)}</td>
        <td>${escapeHTML(member.nim)}</td>
        <td>${escapeHTML(member.email)}</td>
        <td>${escapeHTML(member.phone)}</td>
        <td>
          <button class="action-btn" data-edit-member="${escapeHTML(member.id)}" aria-label="Edit anggota"><i class="bi bi-pencil"></i></button>
          <button class="action-btn delete" data-delete-member="${escapeHTML(member.id)}" aria-label="Hapus anggota"><i class="bi bi-trash"></i></button>
        </td>
      </tr>`).join("");
    $("#memberCount").textContent = `${rows.length} anggota`;
    $("#membersEmpty").classList.toggle("d-none", rows.length > 0);
  }

  function renderLoans() {
    const query = ($("#loanSearch").value || "").trim().toLowerCase();
    const rows = [...data.loans].sort((a, b) => b.createdAt - a.createdAt).filter(loan =>
      [loan.memberName, loan.bookTitle, loan.loanDate, loan.dueDate].some(v => String(v).toLowerCase().includes(query))
    );
    $("#loansTable").innerHTML = rows.map(loan => `
      <tr>
        <td><strong>${escapeHTML(loan.memberName)}</strong></td>
        <td>${escapeHTML(loan.bookTitle)}</td>
        <td>${formatDate(loan.loanDate)}</td>
        <td>${formatDate(loan.dueDate)}</td>
        <td>${formatDate(loan.returnDate)}</td>
        <td>${statusBadge(loan.status)}</td>
        <td>
          ${loan.status === "Dipinjam" ? `<button class="action-btn" data-return-loan="${escapeHTML(loan.id)}" title="Proses pengembalian"><i class="bi bi-check2-circle"></i> Kembali</button>` : '<span class="text-secondary">Selesai</span>'}
          <button class="action-btn delete" data-delete-loan="${escapeHTML(loan.id)}" aria-label="Hapus transaksi"><i class="bi bi-trash"></i></button>
        </td>
      </tr>`).join("");
    $("#loanCount").textContent = `${rows.length} transaksi`;
    $("#loansEmpty").classList.toggle("d-none", rows.length > 0);
  }

  function renderReports() {
    $("#reportBooks").textContent = data.books.length;
    $("#reportMembers").textContent = data.members.length;
    $("#reportLoans").textContent = data.loans.length;
    const rows = [...data.loans].sort((a, b) => b.createdAt - a.createdAt);
    $("#reportTable").innerHTML = rows.map((loan, index) => `
      <tr><td>${index + 1}</td><td>${escapeHTML(loan.memberName)}</td><td>${escapeHTML(loan.bookTitle)}</td><td>${formatDate(loan.loanDate)}</td><td>${statusBadge(loan.status)}</td></tr>
    `).join("");
    $("#reportEmpty").classList.toggle("d-none", rows.length > 0);
  }

  function refreshLoanOptions() {
    const memberSelect = $("#loanMember");
    const bookSelect = $("#loanBook");
    const selectedMember = memberSelect.value;
    const selectedBook = bookSelect.value;
    memberSelect.innerHTML = '<option value="">Pilih anggota</option>' + data.members.map(m =>
      `<option value="${escapeHTML(m.id)}">${escapeHTML(m.name)} (${escapeHTML(m.nim)})</option>`).join("");
    bookSelect.innerHTML = '<option value="">Pilih buku</option>' + data.books.filter(b => b.stock > 0).map(b =>
      `<option value="${escapeHTML(b.id)}">${escapeHTML(b.title)} — stok ${b.stock}</option>`).join("");
    if (data.members.some(m => m.id === selectedMember)) memberSelect.value = selectedMember;
    if (data.books.some(b => b.id === selectedBook && b.stock > 0)) bookSelect.value = selectedBook;
  }

  function renderAll() {
    renderDashboard();
    renderBooks();
    renderMembers();
    renderLoans();
    renderReports();
    refreshLoanOptions();
  }

  function makeId(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  }

  $("#bookForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const id = $("#bookId").value;
    const book = {
      id: id || makeId("b"),
      code: $("#bookCode").value.trim(),
      title: $("#bookTitle").value.trim(),
      author: $("#bookAuthor").value.trim(),
      category: $("#bookCategory").value,
      stock: Number($("#bookStock").value)
    };
    if (!Number.isInteger(book.stock) || book.stock < 1) return showToast("Stok harus berupa angka minimal 1.");
    const duplicate = data.books.some(item => item.code.toLowerCase() === book.code.toLowerCase() && item.id !== id);
    if (duplicate) return showToast("Kode buku sudah digunakan. Masukkan kode yang berbeda.");
    if (id) {
      const oldBook = data.books.find(item => item.id === id);
      const borrowedCount = data.loans.filter(loan => loan.bookId === id && loan.status === "Dipinjam").length;
      if (book.stock < borrowedCount) return showToast(`Stok tidak boleh kurang dari ${borrowedCount}, karena buku masih dipinjam.`);
      Object.assign(oldBook, book);
      showToast("Data buku berhasil diperbarui.");
    } else {
      data.books.push(book);
      showToast("Buku berhasil ditambahkan.");
    }
    saveData();
    resetForm("bookForm");
    closeModal("bookModal");
  });

  $("#memberForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const id = $("#memberId").value;
    const member = {
      id: id || makeId("m"),
      name: $("#memberName").value.trim(),
      nim: $("#memberNim").value.trim(),
      email: $("#memberEmail").value.trim(),
      phone: $("#memberPhone").value.trim()
    };
    const duplicate = data.members.some(item => item.nim.toLowerCase() === member.nim.toLowerCase() && item.id !== id);
    if (duplicate) return showToast("NIM/nomor identitas sudah terdaftar.");
    if (id) {
      Object.assign(data.members.find(item => item.id === id), member);
      showToast("Data anggota berhasil diperbarui.");
    } else {
      data.members.push(member);
      showToast("Anggota berhasil ditambahkan.");
    }
    saveData();
    resetForm("memberForm");
    closeModal("memberModal");
  });

  $("#loanForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const member = data.members.find(item => item.id === $("#loanMember").value);
    const book = data.books.find(item => item.id === $("#loanBook").value);
    const loanDate = $("#loanDate").value;
    const dueDate = $("#dueDate").value;
    if (!member || !book) return showToast("Pilih anggota dan buku yang valid.");
    if (book.stock < 1) return showToast("Stok buku sedang kosong.");
    if (!loanDate || !dueDate || dueDate < loanDate) return showToast("Tanggal kembali harus sama dengan atau setelah tanggal pinjam.");
    data.loans.push({
      id: makeId("l"), memberId: member.id, memberName: member.name,
      bookId: book.id, bookTitle: book.title, loanDate, dueDate,
      returnDate: "", status: "Dipinjam", createdAt: Date.now()
    });
    book.stock -= 1;
    saveData();
    resetForm("loanForm");
    closeModal("loanModal");
    showToast("Peminjaman berhasil dicatat.");
  });

  document.addEventListener("click", (event) => {
    const modalButton = event.target.closest("[data-modal]");
    if (modalButton) {
      const modalId = modalButton.dataset.modal;
      if (modalId === "bookModal") {
        resetForm("bookForm"); $("#bookModalTitle").textContent = "Tambah Buku";
      } else if (modalId === "memberModal") {
        resetForm("memberForm"); $("#memberModalTitle").textContent = "Tambah Anggota";
      } else if (modalId === "loanModal") {
        if (!data.members.length || !data.books.some(book => book.stock > 0)) {
          showToast("Tambahkan anggota dan buku dengan stok tersedia terlebih dahulu.");
          return;
        }
        resetForm("loanForm");
        $("#loanDate").value = todayISO();
        $("#dueDate").value = addDays(todayISO(), 7);
        refreshLoanOptions();
      }
      openModal(modalId);
      return;
    }

    const editBookButton = event.target.closest("[data-edit-book]");
    if (editBookButton) {
      const book = data.books.find(item => item.id === editBookButton.dataset.editBook);
      if (!book) return;
      $("#bookId").value = book.id;
      $("#bookCode").value = book.code;
      $("#bookTitle").value = book.title;
      $("#bookAuthor").value = book.author;
      $("#bookCategory").value = book.category;
      $("#bookStock").value = book.stock;
      $("#bookModalTitle").textContent = "Edit Buku";
      openModal("bookModal");
      return;
    }

    const deleteBookButton = event.target.closest("[data-delete-book]");
    if (deleteBookButton) {
      const id = deleteBookButton.dataset.deleteBook;
      if (data.loans.some(loan => loan.bookId === id && loan.status === "Dipinjam")) return showToast("Buku tidak dapat dihapus karena masih dipinjam.");
      if (!confirm("Yakin ingin menghapus data buku ini?")) return;
      data.books = data.books.filter(book => book.id !== id);
      saveData(); showToast("Data buku dihapus."); return;
    }

    const editMemberButton = event.target.closest("[data-edit-member]");
    if (editMemberButton) {
      const member = data.members.find(item => item.id === editMemberButton.dataset.editMember);
      if (!member) return;
      $("#memberId").value = member.id;
      $("#memberName").value = member.name;
      $("#memberNim").value = member.nim;
      $("#memberEmail").value = member.email;
      $("#memberPhone").value = member.phone;
      $("#memberModalTitle").textContent = "Edit Anggota";
      openModal("memberModal");
      return;
    }

    const deleteMemberButton = event.target.closest("[data-delete-member]");
    if (deleteMemberButton) {
      const id = deleteMemberButton.dataset.deleteMember;
      if (data.loans.some(loan => loan.memberId === id && loan.status === "Dipinjam")) return showToast("Anggota masih memiliki peminjaman aktif.");
      if (!confirm("Yakin ingin menghapus data anggota ini?")) return;
      data.members = data.members.filter(member => member.id !== id);
      saveData(); showToast("Data anggota dihapus."); return;
    }

    const returnButton = event.target.closest("[data-return-loan]");
    if (returnButton) {
      const loan = data.loans.find(item => item.id === returnButton.dataset.returnLoan);
      if (!loan || loan.status !== "Dipinjam") return;
      if (!confirm(`Proses pengembalian buku "${loan.bookTitle}"?`)) return;
      loan.status = "Dikembalikan";
      loan.returnDate = todayISO();
      const book = data.books.find(item => item.id === loan.bookId);
      if (book) book.stock += 1;
      saveData(); showToast("Buku berhasil dikembalikan."); return;
    }

    const deleteLoanButton = event.target.closest("[data-delete-loan]");
    if (deleteLoanButton) {
      const loan = data.loans.find(item => item.id === deleteLoanButton.dataset.deleteLoan);
      if (!loan) return;
      if (!confirm("Hapus riwayat transaksi ini?")) return;
      if (loan.status === "Dipinjam") {
        const book = data.books.find(item => item.id === loan.bookId);
        if (book) book.stock += 1;
      }
      data.loans = data.loans.filter(item => item.id !== loan.id);
      saveData(); showToast("Transaksi berhasil dihapus.");
    }
  });

  $$(".side-nav .nav-link").forEach(link => link.addEventListener("click", (event) => {
    event.preventDefault(); navigate(link.dataset.page);
  }));
  $$("[data-go]").forEach(link => link.addEventListener("click", (event) => {
    event.preventDefault(); navigate(link.dataset.go);
  }));
  ["bookSearch", "memberSearch", "loanSearch"].forEach(id => {
    $(`#${id}`).addEventListener("input", () => {
      if (id === "bookSearch") renderBooks();
      if (id === "memberSearch") renderMembers();
      if (id === "loanSearch") renderLoans();
    });
  });

  $("#menuToggle").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
  $("#printReport").addEventListener("click", () => window.print());
  $("#loanDate").addEventListener("change", () => {
    const loanDate = $("#loanDate").value;
    if (loanDate) $("#dueDate").min = loanDate;
    if ($("#dueDate").value && $("#dueDate").value < loanDate) $("#dueDate").value = addDays(loanDate, 7);
  });

  $("#sidebarYear").textContent = new Date().getFullYear();
  $("#todayText").textContent = new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const initialPage = location.hash.replace("#", "");
  navigate(initialPage || "dashboard");
  renderAll();
})();