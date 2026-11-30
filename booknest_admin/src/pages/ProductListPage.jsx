import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import { categoryNames } from '../data/sample.js';
import ProductTable from '../components/ProductTable.jsx';
import useProductSearch from '../hooks/useProductSearch.js';
import { useToast } from '../context/ToastContext.jsx';

export default function ProductListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  // Đọc tham số từ URL (Mục 4.3.3)
  const q = searchParams.get('q') ?? '';
  const category = searchParams.get('category') ?? '';
  const status = searchParams.get('status') ?? '';
  const rawPageParam = searchParams.get('page');
  const parsedPage = Number(rawPageParam ?? '1');
  const page = Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  const [keyword, setKeyword] = useState(q);
  const [categories, setCategories] = useState([]);
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const timerRef = useRef(null);

  // Khi URL thay đổi (bấm Back/Forward hoặc mở thẳng URL), cập nhật lại ô tìm kiếm
  useEffect(() => {
    setKeyword(q);
  }, [q]);

  // Huỷ hẹn giờ debounce khi rời trang
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Tải danh sách danh mục từ API
  useEffect(() => {
    let mounted = true;
    api
      .get('/categories')
      .then((res) => {
        if (mounted && Array.isArray(res.data)) {
          setCategories(res.data);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  // Bản đồ id -> tên danh mục
  const categoriesMap = { ...categoryNames };
  categories.forEach((c) => {
    categoriesMap[c.id] = c.name;
  });

  const { data, setData, total, setTotal, loading, error, reload } = useProductSearch({
    q,
    category,
    status,
    page,
    limit: 8,
  });

  const totalPages = Math.max(1, Math.ceil(total / 8));

  function updateParams(next, replace = false) {
    const params = {};
    const newQ = next.q !== undefined ? String(next.q).trim() : q.trim();
    const newCategory = next.category !== undefined ? next.category : category;
    const newStatus = next.status !== undefined ? next.status : status;
    const newPage = next.page !== undefined ? next.page : page;

    if (newQ) params.q = newQ;
    if (newCategory) params.category = newCategory;
    if (newStatus) params.status = newStatus;
    if (newPage >= 1) params.page = String(newPage);

    setSearchParams(params, { replace });
  }

  // Chuẩn hoá nếu page trên URL không hợp lệ (ví dụ page=-3) hoặc vượt quá totalPages (page=999)
  useEffect(() => {
    if (rawPageParam !== null && (!Number.isInteger(parsedPage) || parsedPage < 1)) {
      updateParams({ page: 1 }, true);
    } else if (!loading && !error && total > 0 && page > totalPages) {
      updateParams({ page: totalPages }, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawPageParam, parsedPage, loading, error, total, page, totalPages]);

  function handleSearchChange(e) {
    const val = e.target.value;
    setKeyword(val);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      updateParams({ q: val, page: 1 });
    }, 500);
  }

  function handleCategoryChange(e) {
    if (timerRef.current) clearTimeout(timerRef.current);
    updateParams({ q: keyword, category: e.target.value, page: 1 });
  }

  function handleStatusChange(e) {
    if (timerRef.current) clearTimeout(timerRef.current);
    updateParams({ q: keyword, status: e.target.value, page: 1 });
  }

  async function handleConfirmDelete() {
    if (!deleteItem || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${deleteItem.id}`);
      const removedId = deleteItem.id;
      setDeleteItem(null);
      setData((prev) => prev.filter((p) => p.id !== removedId));
      setTotal((prev) => Math.max(0, prev - 1));
      showToast('Đã xoá sản phẩm');
      reload();
    } catch (err) {
      setDeleteItem(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className="toolbar">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          className="btn-primary"
          data-testid="add-button"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      <div className="filters">
        <input
          type="text"
          className="filter-search"
          data-testid="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={keyword}
          onChange={handleSearchChange}
        />

        <select
          data-testid="category-filter"
          value={category}
          onChange={handleCategoryChange}
        >
          <option value="">Tất cả</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          data-testid="status-filter"
          value={status}
          onChange={handleStatusChange}
        >
          <option value="">Tất cả</option>
          <option value="active">Đang phát hành</option>
          <option value="inactive">Ngừng phát hành</option>
        </select>
      </div>

      {loading && (
        <div className="state-box" data-testid="loading">
          Đang tải danh sách sản phẩm...
        </div>
      )}

      {!loading && error && (
        <div className="state-box state-error" data-testid="error-message">
          <p>{error}</p>
          <button
            type="button"
            className="btn-primary"
            data-testid="retry-button"
            onClick={reload}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && data.length === 0 && (
        <div className="state-box" data-testid="empty-state">
          Không có sản phẩm nào
        </div>
      )}

      {!loading && !error && data.length > 0 && (
        <>
          <ProductTable
            products={data}
            categoriesMap={categoriesMap}
            onDelete={(item) => setDeleteItem(item)}
          />

          <div className="pagination" data-testid="pagination">
            <button
              type="button"
              data-testid="page-prev"
              disabled={page <= 1}
              onClick={() => updateParams({ page: page - 1 })}
            >
              Trước
            </button>
            <span className="page-current" data-testid="page-current">
              {`${page} / ${totalPages}`}
            </span>
            <button
              type="button"
              data-testid="page-next"
              disabled={page >= totalPages}
              onClick={() => updateParams({ page: page + 1 })}
            >
              Sau
            </button>
          </div>
        </>
      )}

      {deleteItem && (
        <div className="dialog-backdrop" data-testid="confirm-dialog">
          <div className="dialog-box">
            <h3>Xác nhận xoá</h3>
            <p>Bạn có chắc muốn xoá sản phẩm "{deleteItem.name}" không?</p>
            <div className="dialog-actions">
              <button
                type="button"
                data-testid="confirm-no"
                onClick={() => setDeleteItem(null)}
                disabled={deleting}
              >
                Huỷ
              </button>
              <button
                type="button"
                className="btn-primary"
                data-testid="confirm-yes"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                Đồng ý
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
