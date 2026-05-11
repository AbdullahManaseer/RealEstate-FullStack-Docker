// ================================================
// hooks/useProperties.js
// ================================================
// استخدام: import { useProperties } from './hooks/useProperties';

import { useState, useEffect, useCallback } from 'react';

// ← غيّر هذا الرابط ليتطابق مع مسار الـ API على سيرفرك
const API_BASE = 'http://localhost/real-estate/api/properties.php';

/**
 * Hook لجلب العقارات من الـ API مع فلترة وصفحات
 *
 * @param {object} filters - { type, status, search, sort, page, limit }
 * @returns {{ properties, pagination, loading, error, refetch }}
 */
export function useProperties(filters = {}) {
  const [properties, setProperties] = useState([]);
  const [pagination, setPagination]  = useState(null);
  const [loading,    setLoading]     = useState(false);
  const [error,      setError]       = useState(null);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    setError(null);

    // بناء query string من الفلاتر (مع تجاهل القيم الفارغة)
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, val]) => {
      if (val !== null && val !== undefined && val !== '' && val !== 'الكل') {
        params.append(key, val);
      }
    });

    try {
      const res  = await fetch(`${API_BASE}?${params.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();

      if (!json.success) throw new Error(json.message || 'فشل في جلب البيانات');

      setProperties(json.data);
      setPagination(json.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]); // eslint-disable-line

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  return { properties, pagination, loading, error, refetch: fetchProperties };
}


// ================================================
// RealEstateApp.jsx  (الصفحة الرئيسية — مع API حقيقي)
// ================================================

import { useState } from 'react';
import { useProperties } from './hooks/useProperties';

/* ---- PropertyCard (نفس المكوّن السابق، مختصر هنا) ---- */
function PropertyCard({ property: p }) {
  const [liked, setLiked] = useState(false);

  const formatPrice = (price, status) => {
    if (status === 'للإيجار') return `$${Number(price).toLocaleString()} / شهر`;
    if (price >= 1_000_000)  return `$${(price / 1_000_000).toFixed(1)}م`;
    if (price >= 1_000)      return `$${(price / 1_000).toFixed(0)}ك`;
    return `$${Number(price).toLocaleString()}`;
  };

  return (
    <div className="card h-100 border-0 shadow-sm property-card"
         style={{ borderRadius: 16, overflow: 'hidden', transition: 'transform .2s' }}>

      {/* صورة العقار */}
      <div style={{ position: 'relative', height: 200 }}>
        <img
          src={p.image_url || 'https://via.placeholder.com/600x400?text=عقار'}
          alt={p.title}
          className="w-100 h-100"
          style={{ objectFit: 'cover' }}
        />
        {/* شارة الحالة */}
        <span className="badge position-absolute"
              style={{ top: 12, right: 12, background: p.status === 'للبيع' ? '#1D9E75' : '#185FA5', borderRadius: 20 }}>
          {p.status}
        </span>
        {/* شارة الـ tag */}
        {p.tag && (
          <span className="badge position-absolute"
                style={{ top: 12, left: 12, background: '#D85A30', borderRadius: 20, fontSize: 11 }}>
            {p.tag}
          </span>
        )}
        {/* زر المفضلة */}
        <button onClick={() => setLiked(!liked)}
                className="btn btn-light btn-sm position-absolute rounded-circle d-flex align-items-center justify-content-center"
                style={{ bottom: 12, left: 12, width: 34, height: 34, padding: 0 }}>
          {liked ? '❤️' : '🤍'}
        </button>
      </div>

      {/* محتوى البطاقة */}
      <div className="card-body d-flex flex-column" dir="rtl">
        <div className="d-flex justify-content-between align-items-start mb-1">
          <h6 className="card-title mb-0 fw-bold" style={{ fontSize: 15 }}>{p.title}</h6>
          <span className="fw-bold text-nowrap" style={{ color: '#D85A30', fontSize: 15 }}>
            {formatPrice(p.price, p.status)}
          </span>
        </div>

        <p className="text-muted mb-3" style={{ fontSize: 12 }}>📍 {p.location}</p>

        <div className="d-flex gap-3 mt-auto pt-2 border-top" style={{ fontSize: 13 }}>
          {p.beds  != null && <span>🛏 {p.beds} غرف</span>}
          {p.baths != null && <span>🚿 {p.baths} حمام</span>}
          {p.area  != null && <span className="ms-auto">📐 {p.area} م²</span>}
        </div>
      </div>
    </div>
  );
}

/* ---- حالة التحميل ---- */
function SkeletonCard() {
  return (
    <div className="card h-100 border-0 shadow-sm" style={{ borderRadius: 16, overflow: 'hidden' }}>
      <div style={{ height: 200, background: '#e8e4dd', animation: 'pulse 1.5s ease-in-out infinite' }} />
      <div className="card-body">
        <div style={{ height: 16, background: '#e8e4dd', borderRadius: 8, marginBottom: 8 }} />
        <div style={{ height: 12, background: '#f0ede8', borderRadius: 8, width: '60%' }} />
      </div>
    </div>
  );
}

/* ---- الصفحة الرئيسية ---- */
export default function RealEstateApp() {
  const [search,       setSearch]       = useState('');
  const [typeFilter,   setTypeFilter]   = useState('الكل');
  const [statusFilter, setStatusFilter] = useState('الكل');
  const [sort,         setSort]         = useState('id');
  const [page,         setPage]         = useState(1);

  const { properties, pagination, loading, error } = useProperties({
    search:  search  || undefined,
    type:    typeFilter  !== 'الكل' ? typeFilter  : undefined,
    status:  statusFilter !== 'الكل' ? statusFilter : undefined,
    sort,
    page,
    limit: 9,
  });

  const TYPES    = ['الكل','فيلا','شقة','دوبلكس','استوديو','منزل','أرض'];
  const STATUSES = ['الكل','للبيع','للإيجار'];

  const chipStyle = (active, color = '#D85A30') => ({
    padding: '6px 16px', borderRadius: 30,
    border:     active ? `2px solid ${color}` : '1.5px solid #ddd',
    background: active ? color : '#fff',
    color:      active ? '#fff' : '#555',
    fontSize: 13, fontWeight: active ? 700 : 400,
    cursor: 'pointer', transition: 'all .15s',
    whiteSpace: 'nowrap',
  });

  return (
    <div dir="rtl" style={{ minHeight: '100vh', background: '#f7f4ef', fontFamily: "'Segoe UI','Noto Sans Arabic',sans-serif" }}>

      {/* Hero + بحث */}
      <div style={{ background: 'linear-gradient(135deg,#1a2744,#2d4a8a,#1D9E75)', padding: '60px 24px 80px', textAlign: 'center' }}>
        <h1 style={{ color: '#fff', fontSize: 'clamp(28px,5vw,48px)', fontWeight: 800, margin: '0 0 12px' }}>
          اعثر على منزل أحلامك
        </h1>
        <p style={{ color: 'rgba(255,255,255,.7)', margin: '0 0 32px' }}>بيانات حقيقية من قاعدة بيانات MySQL</p>
        <div style={{ maxWidth: 580, margin: '0 auto', background: '#fff', borderRadius: 50, display: 'flex', padding: '6px 8px 6px 20px', boxShadow: '0 8px 32px rgba(0,0,0,.18)' }}>
          <span style={{ color: '#aaa', fontSize: 18, lineHeight: '38px' }}>🔍</span>
          <input
            type="text" placeholder="ابحث بالمدينة أو نوع العقار..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            style={{ flex: 1, border: 'none', outline: 'none', fontSize: 14, padding: '8px 12px', background: 'transparent', direction: 'rtl' }}
          />
          <button style={{ background: '#D85A30', color: '#fff', border: 'none', borderRadius: 40, padding: '10px 24px', fontWeight: 700, cursor: 'pointer' }}>
            بحث
          </button>
        </div>
      </div>

      {/* فلاتر */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '28px 24px 8px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <span style={{ fontSize: 13, color: '#888', fontWeight: 600, lineHeight: '32px' }}>النوع:</span>
          {TYPES.map(t => <button key={t} style={chipStyle(typeFilter === t)} onClick={() => { setTypeFilter(t); setPage(1); }}>{t}</button>)}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 13, color: '#888', fontWeight: 600 }}>الحالة:</span>
          {STATUSES.map(s => <button key={s} style={chipStyle(statusFilter === s,'#185FA5')} onClick={() => { setStatusFilter(s); setPage(1); }}>{s}</button>)}
          <span style={{ fontSize: 13, color: '#888', fontWeight: 600, marginRight: 12 }}>الترتيب:</span>
          <select value={sort} onChange={e => { setSort(e.target.value); setPage(1); }}
                  style={{ padding: '7px 12px', borderRadius: 30, border: '1.5px solid #ddd', background: '#fff', fontSize: 13, cursor: 'pointer' }}>
            <option value="id">افتراضي</option>
            <option value="price_asc">السعر: الأقل أولاً</option>
            <option value="price_desc">السعر: الأعلى أولاً</option>
          </select>
        </div>
      </div>

      {/* محتوى */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '20px 24px 60px' }}>

        {/* رسالة الخطأ */}
        {error && (
          <div style={{ background: '#FCEBEB', border: '1px solid #F09595', color: '#A32D2D', borderRadius: 12, padding: '16px 20px', marginBottom: 24 }}>
            ⚠️ تعذّر الاتصال بالـ API: <strong>{error}</strong>
            <br /><small>تأكد من تشغيل السيرفر وضبط إعدادات قاعدة البيانات في <code>properties.php</code></small>
          </div>
        )}

        {/* شبكة البطاقات */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 24 }}>
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
            : properties.map(p => <PropertyCard key={p.id} property={p} />)
          }
        </div>

        {/* لا نتائج */}
        {!loading && !error && properties.length === 0 && (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#aaa' }}>
            <div style={{ fontSize: 48 }}>🏚️</div>
            <p style={{ fontSize: 18, color: '#666', fontWeight: 600 }}>لا توجد عقارات مطابقة</p>
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.last_page > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 40 }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                    style={{ ...chipStyle(false), opacity: page === 1 ? .4 : 1 }}>
              ← السابق
            </button>
            {Array.from({ length: pagination.last_page }, (_, i) => i + 1).map(n => (
              <button key={n} onClick={() => setPage(n)} style={chipStyle(n === page)}>{n}</button>
            ))}
            <button onClick={() => setPage(p => Math.min(pagination.last_page, p + 1))}
                    disabled={page === pagination.last_page}
                    style={{ ...chipStyle(false), opacity: page === pagination.last_page ? .4 : 1 }}>
              التالي →
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{ background: '#1a2744', color: 'rgba(255,255,255,.5)', textAlign: 'center', padding: 24, fontSize: 13 }}>
        <span style={{ color: '#D85A30', fontWeight: 700 }}>عقاراتي</span> · مدعوم بـ PHP + MySQL + React
      </div>
    </div>
  );
}
