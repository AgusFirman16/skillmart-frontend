import { useEffect, useState } from 'react';
import { api } from '../api/api';

const STATUS_OPTIONS = [
  'Menunggu Konfirmasi',
  'Diterima',
  'Sedang Dikerjakan',
  'Selesai',
  'Dibatalkan',
];

export default function OrdersPage({ user }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ type: '', text: '' });

  // Review modal
  const [reviewOrder, setReviewOrder] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await api.getOrders();
      setOrders(data);
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.updateOrderStatus(orderId, newStatus);
      setMsg({ type: 'success', text: `Status pesanan berhasil diubah menjadi "${newStatus}".` });
      loadOrders();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createReview({
        orderId: reviewOrder._id,
        rating: Number(reviewForm.rating),
        comment: reviewForm.comment,
      });
      setReviewOrder(null);
      setReviewForm({ rating: 5, comment: '' });
      setMsg({ type: 'success', text: 'Terima kasih! Ulasan dan rating Anda telah tersimpan.' });
      loadOrders();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const getBadgeClass = (status) => {
    if (status === 'Selesai') return 'badge-green';
    if (status === 'Dibatalkan') return 'badge-red';
    if (status === 'Sedang Dikerjakan' || status === 'Diterima') return 'badge-blue';
    return 'badge-orange';
  };

  return (
    <div className="container">
      <h1 style={{ fontSize: '1.5rem', marginBottom: 16 }}>Riwayat &amp; Status Pesanan</h1>

      {msg.text && (
        <div className={`alert ${msg.type === 'error' ? 'alert-error' : 'alert-success'}`}>
          {msg.text}
        </div>
      )}

      {loading ? (
        <p className="muted">Memuat data pesanan...</p>
      ) : orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p className="muted">Anda belum memiliki riwayat pesanan jasa.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {orders.map((ord) => {
            const isCustomer = user && (ord.customer?._id === user._id || ord.customer === user._id);
            const isProvider = user && (ord.provider?._id === user._id || ord.provider === user._id);

            return (
              <div className="card" key={ord._id}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, alignItems: 'start' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                      <span className={`badge ${getBadgeClass(ord.status)}`}>{ord.status}</span>
                      <span className="muted">Jadwal: {new Date(ord.scheduledDate).toLocaleDateString('id-ID')}</span>
                    </div>
                    <h3 style={{ fontSize: '1.1rem' }}>{ord.service?.title || 'Layanan Jasa'}</h3>
                    <p style={{ margin: '6px 0', fontSize: '0.93rem' }}>
                      <strong>Kebutuhan:</strong> {ord.requirementDescription}
                    </p>
                    <p className="muted">
                      Pelanggan: {ord.customer?.name} • Penyedia: {ord.provider?.name}
                    </p>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div className="price" style={{ marginBottom: 10 }}>
                      Rp {Number(ord.service?.price || 0).toLocaleString('id-ID')}
                    </div>

                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      {(isProvider || user?.role === 'admin') && (
                        <select
                          className="input"
                          style={{ width: 'auto', padding: '6px 10px', fontSize: '0.85rem' }}
                          value={ord.status}
                          onChange={(e) => handleStatusChange(ord._id, e.target.value)}
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      )}

                      {isCustomer && ord.status === 'Selesai' && (
                        <button className="btn btn-primary btn-sm" onClick={() => setReviewOrder(ord)}>
                          ★ Beri Ulasan
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {reviewOrder && (
        <div className="modal-backdrop" onClick={() => setReviewOrder(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 8 }}>Beri Ulasan Layanan</h2>
            <p className="muted" style={{ marginBottom: 14 }}>{reviewOrder.service?.title}</p>
            <form onSubmit={handleReviewSubmit}>
              <div className="form-group">
                <label className="form-label">Rating (1 - 5 Bintang)</label>
                <select className="input" value={reviewForm.rating} onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}>
                  <option value={5}>★★★★★ (5 - Sangat Memuaskan)</option>
                  <option value={4}>★★★★☆ (4 - Bagus)</option>
                  <option value={3}>★★★☆☆ (3 - Cukup)</option>
                  <option value={2}>★★☆☆☆ (2 - Kurang)</option>
                  <option value={1}>★☆☆☆☆ (1 - Buruk)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Komentar Ulasan</label>
                <textarea
                  className="input"
                  rows={3}
                  required
                  placeholder="Bagikan pengalaman Anda menggunakan jasa ini..."
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setReviewOrder(null)}>Batal</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Kirim Ulasan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
