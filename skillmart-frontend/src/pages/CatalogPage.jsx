import { useEffect, useState } from 'react';
import { api } from '../api/api';

export default function CatalogPage({ user, onRequireLogin, onOrderSuccess }) {
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [selectedCat, setSelectedCat] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ type: '', text: '' });

  // Modals state
  const [detailService, setDetailService] = useState(null);
  const [serviceReviews, setServiceReviews] = useState([]);
  const [orderForm, setOrderForm] = useState({ requirementDescription: '', scheduledDate: '' });

  const [showServiceModal, setShowServiceModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [serviceForm, setServiceForm] = useState({
    category: '',
    title: '',
    description: '',
    price: '',
    estimatedDays: '2-3 hari kerja',
  });

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [catForm, setCatForm] = useState({ name: '', description: '' });

  const loadData = async (catId = selectedCat, query = search) => {
    setLoading(true);
    try {
      const [cats, svcs] = await Promise.all([
        api.getCategories(),
        api.getServices({ category: catId, search: query }),
      ]);
      setCategories(cats);
      setServices(svcs);
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData('', '');
  }, []);

  const handleFilterCategory = (catId) => {
    setSelectedCat(catId);
    loadData(catId, search);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadData(selectedCat, search);
  };

  const openDetail = async (svc) => {
    setDetailService(svc);
    setOrderForm({ requirementDescription: '', scheduledDate: '' });
    try {
      const [fullSvc, revs] = await Promise.all([
        api.getServiceById(svc._id),
        api.getReviewsByService(svc._id),
      ]);
      setDetailService(fullSvc);
      setServiceReviews(revs);
    } catch {
      setServiceReviews([]);
    }
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      onRequireLogin();
      return;
    }
    try {
      await api.createOrder({
        serviceId: detailService._id,
        requirementDescription: orderForm.requirementDescription,
        scheduledDate: orderForm.scheduledDate,
      });
      setDetailService(null);
      setMsg({ type: 'success', text: 'Pesanan berhasil dibuat! Silakan cek menu Pesanan Saya.' });
      onOrderSuccess();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const openAddService = () => {
    setEditingService(null);
    setServiceForm({
      category: categories[0]?._id || '',
      title: '',
      description: '',
      price: '',
      estimatedDays: '2-3 hari kerja',
    });
    setShowServiceModal(true);
  };

  const openEditService = (svc) => {
    setEditingService(svc);
    setServiceForm({
      category: svc.category?._id || svc.category || '',
      title: svc.title,
      description: svc.description,
      price: svc.price,
      estimatedDays: svc.estimatedDays || '2-3 hari kerja',
    });
    setShowServiceModal(true);
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...serviceForm, price: Number(serviceForm.price) };
      if (editingService) {
        await api.updateService(editingService._id, payload);
        setMsg({ type: 'success', text: 'Layanan jasa berhasil diperbarui.' });
      } else {
        await api.createService(payload);
        setMsg({ type: 'success', text: 'Layanan jasa baru berhasil ditambahkan.' });
      }
      setShowServiceModal(false);
      loadData();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const handleDeleteService = async (id) => {
    if (!window.confirm('Yakin ingin menghapus layanan jasa ini?')) return;
    try {
      await api.deleteService(id);
      setMsg({ type: 'success', text: 'Layanan jasa berhasil dihapus.' });
      loadData();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    try {
      await api.createCategory(catForm);
      setCatForm({ name: '', description: '' });
      setShowCategoryModal(false);
      setMsg({ type: 'success', text: 'Kategori baru berhasil ditambahkan.' });
      loadData();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const formatRp = (val) => `Rp ${Number(val || 0).toLocaleString('id-ID')}`;

  return (
    <div className="container">
      {msg.text && (
        <div className={`alert ${msg.type === 'error' ? 'alert-error' : 'alert-success'}`} style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>{msg.text}</span>
          <button onClick={() => setMsg({ type: '', text: '' })} style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700 }}>✕</button>
        </div>
      )}

      {/* Mobile Category Chips */}
      <div className="mobile-chips">
        <button className={`chip ${selectedCat === '' ? 'active' : ''}`} onClick={() => handleFilterCategory('')}>
          Semua
        </button>
        {categories.map((c) => (
          <button key={c._id} className={`chip ${selectedCat === c._id ? 'active' : ''}`} onClick={() => handleFilterCategory(c._id)}>
            {c.name}
          </button>
        ))}
      </div>

      <div className="catalog-layout">
        {/* Desktop Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-title">Kategori Jasa</div>
          <div className="cat-list">
            <button className={`cat-item ${selectedCat === '' ? 'active' : ''}`} onClick={() => handleFilterCategory('')}>
              Semua Kategori
            </button>
            {categories.map((c) => (
              <button key={c._id} className={`cat-item ${selectedCat === c._id ? 'active' : ''}`} onClick={() => handleFilterCategory(c._id)}>
                {c.name}
              </button>
            ))}
          </div>

          {user && (
            <button className="btn btn-outline btn-sm" style={{ width: '100%', marginTop: 16 }} onClick={() => setShowCategoryModal(true)}>
              + Tambah Kategori
            </button>
          )}
        </aside>

        {/* Main Content */}
        <main>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h1 style={{ fontSize: '1.5rem' }}>Katalog Layanan Jasa</h1>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: 6 }}>
                <input
                  className="input"
                  style={{ width: 220 }}
                  placeholder="Cari layanan jasa..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <button className="btn btn-outline btn-sm" type="submit">Cari</button>
              </form>

              {user && (user.role === 'penyedia' || user.role === 'admin') && (
                <button className="btn btn-primary btn-sm" onClick={openAddService}>
                  + Tambah Jasa
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <p className="muted">Memuat daftar layanan jasa...</p>
          ) : services.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 40 }}>
              <p className="muted">Belum ada layanan jasa yang ditemukan.</p>
            </div>
          ) : (
            <div className="services-grid">
              {services.map((svc) => {
                const isOwner = user && (svc.provider?._id === user._id || svc.provider === user._id || user.role === 'admin');
                return (
                  <div className="card" key={svc._id}>
                    <div>
                      <div className="card-thumb">
                        <span className="badge badge-maroon">{svc.category?.name || 'Umum'}</span>
                        <span className="badge badge-green">Tersedia</span>
                      </div>
                      <h3 style={{ fontSize: '1.05rem', marginBottom: 4 }}>{svc.title}</h3>
                      <p className="muted" style={{ fontSize: '0.84rem', marginBottom: 8 }}>
                        Oleh: <strong>{svc.provider?.name || 'Penyedia Jasa'}</strong>
                      </p>
                      <div className="price">{formatRp(svc.price)}</div>
                      <p className="muted" style={{ marginBottom: 14 }}>
                        ★ {svc.ratingAverage || 0} ({svc.totalReviews || 0} ulasan) • {svc.estimatedDays}
                      </p>
                    </div>

                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => openDetail(svc)}>
                        Detail &amp; Pesan
                      </button>
                      {isOwner && (
                        <>
                          <button className="btn btn-outline btn-sm" onClick={() => openEditService(svc)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDeleteService(svc._id)}>Hapus</button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* Modal Detail Jasa & Form Pemesanan */}
      {detailService && (
        <div className="modal-backdrop" onClick={() => setDetailService(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 12 }}>
              <div>
                <span className="badge badge-maroon">{detailService.category?.name || 'Jasa'}</span>
                <h2 style={{ marginTop: 6 }}>{detailService.title}</h2>
              </div>
              <button onClick={() => setDetailService(null)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            <div className="price">{formatRp(detailService.price)}</div>
            <p style={{ margin: '10px 0' }}>{detailService.description}</p>
            <p className="muted" style={{ marginBottom: 14 }}>
              Penyedia: <strong>{detailService.provider?.name}</strong> ({detailService.provider?.contact || detailService.provider?.email}) • Estimasi: {detailService.estimatedDays}
            </p>

            <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '14px 0' }} />

            <h3 style={{ marginBottom: 10 }}>Pesan Layanan Ini</h3>
            <form onSubmit={handleOrderSubmit}>
              <div className="form-group">
                <label className="form-label">Deskripsi Kebutuhan Anda</label>
                <textarea
                  className="input"
                  rows={3}
                  required
                  placeholder="Jelaskan detail pekerjaan yang dibutuhkan..."
                  value={orderForm.requirementDescription}
                  onChange={(e) => setOrderForm({ ...orderForm, requirementDescription: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Target Tanggal Pengerjaan</label>
                <input
                  type="date"
                  className="input"
                  required
                  value={orderForm.scheduledDate}
                  onChange={(e) => setOrderForm({ ...orderForm, scheduledDate: e.target.value })}
                />
              </div>
              <button className="btn btn-primary" style={{ width: '100%' }}>
                {user ? 'Kirim Pesanan Jasa' : 'Masuk untuk Memesan'}
              </button>
            </form>

            <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '18px 0' }} />

            <h3 style={{ marginBottom: 10 }}>Ulasan Pelanggan ({serviceReviews.length})</h3>
            {serviceReviews.length === 0 ? (
              <p className="muted">Belum ada ulasan untuk layanan ini.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {serviceReviews.map((rev) => (
                  <div key={rev._id} style={{ background: '#f8f9fa', padding: 10, borderRadius: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                      <strong>{rev.customer?.name || 'Pelanggan'}</strong>
                      <span style={{ color: '#b45309', fontWeight: 700 }}>★ {rev.rating}/5</span>
                    </div>
                    <p style={{ fontSize: '0.9rem', marginTop: 4 }}>{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Tambah / Edit Jasa */}
      {showServiceModal && (
        <div className="modal-backdrop" onClick={() => setShowServiceModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 14 }}>{editingService ? 'Edit Layanan Jasa' : 'Tambah Layanan Jasa Baru'}</h2>
            <form onSubmit={handleSaveService}>
              <div className="form-group">
                <label className="form-label">Kategori</label>
                <select className="input" required value={serviceForm.category} onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}>
                  <option value="">-- Pilih Kategori --</option>
                  {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Judul Jasa</label>
                <input className="input" required value={serviceForm.title} onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Deskripsi</label>
                <textarea className="input" rows={3} required value={serviceForm.description} onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Harga (Rp)</label>
                <input type="number" className="input" required min={0} value={serviceForm.price} onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Estimasi Waktu Pengerjaan</label>
                <input className="input" required value={serviceForm.estimatedDays} onChange={(e) => setServiceForm({ ...serviceForm, estimatedDays: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowServiceModal(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Simpan Jasa</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tambah Kategori */}
      {showCategoryModal && (
        <div className="modal-backdrop" onClick={() => setShowCategoryModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 14 }}>Tambah Kategori Jasa</h2>
            <form onSubmit={handleSaveCategory}>
              <div className="form-group">
                <label className="form-label">Nama Kategori</label>
                <input className="input" required value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Deskripsi Singkat</label>
                <input className="input" value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowCategoryModal(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Simpan Kategori</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
