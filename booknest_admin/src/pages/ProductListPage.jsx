import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosClient.js';
import { categoryNames } from '../data/sample.js';
import ProductTable from '../components/ProductTable.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ProductListPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadProducts() {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/products', { params: { page: 1, limit: 8 } });
      setProducts(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (err) {
      setError(err.response?.data?.message ?? err.message ?? 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
    api
      .get('/categories')
      .then((res) => {
        if (Array.isArray(res.data)) setCategories(res.data);
      })
      .catch(() => {});
  }, []);

  const categoriesMap = { ...categoryNames };
  categories.forEach((c) => {
    categoriesMap[c.id] = c.name;
  });

  async function handleConfirmDelete() {
    if (!deleteItem || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${deleteItem.id}`);
      const removedId = deleteItem.id;
      setDeleteItem(null);
      setProducts((prev) => prev.filter((p) => p.id !== removedId));
      showToast('Đã xoá sản phẩm');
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
            onClick={loadProducts}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="state-box" data-testid="empty-state">
          Không có sản phẩm nào
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <ProductTable
          products={products}
          categoriesMap={categoriesMap}
          onDelete={(item) => setDeleteItem(item)}
        />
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
