import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import { useToast } from '../context/ToastContext.jsx';

export default function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: '',
    price: '',
    stock: '',
    status: 'active',
  });
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [loadingProduct, setLoadingProduct] = useState(Boolean(id));
  const [notFound, setNotFound] = useState(false);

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

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    setLoadingProduct(true);
    setNotFound(false);

    api
      .get(`/products/${id}`)
      .then((res) => {
        if (!mounted) return;
        const p = res.data;
        setForm({
          name: p.name ?? '',
          sku: p.sku ?? '',
          category: p.category ?? '',
          price: p.price !== undefined && p.price !== null ? String(p.price) : '',
          stock: p.stock !== undefined && p.stock !== null ? String(p.stock) : '',
          status: p.status ?? 'active',
        });
      })
      .catch((err) => {
        if (!mounted) return;
        if (err.response?.status === 404) {
          setNotFound(true);
        }
      })
      .finally(() => {
        if (mounted) {
          setLoadingProduct(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [id]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  function validate() {
    const newErrors = {};
    const nameTrim = form.name.trim();
    if (nameTrim.length < 3 || nameTrim.length > 100) {
      newErrors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';
    }
    if (!/^[A-Z]{2}-\d{5}$/.test(form.sku)) {
      newErrors.sku = 'SKU phải đúng định dạng AB-12345 (2 chữ in hoa, gạch ngang, 5 chữ số)';
    }
    if (!form.category) {
      newErrors.category = 'Vui lòng chọn danh mục';
    }
    const priceNum = Number(form.price);
    if (form.price === '' || Number.isNaN(priceNum) || !(priceNum > 0)) {
      newErrors.price = 'Giá phải là số lớn hơn 0';
    }
    const stockNum = Number(form.stock);
    if (form.stock === '' || Number.isNaN(stockNum) || !Number.isInteger(stockNum) || stockNum < 0) {
      newErrors.stock = 'Tồn kho phải là số nguyên không âm';
    }
    return newErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;

    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setSaving(true);

    const body = {
      name: form.name.trim(),
      sku: form.sku,
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      status: form.status || 'active',
    };

    try {
      if (id) {
        await api.put(`/products/${id}`, body);
        showToast('Đã cập nhật sản phẩm');
      } else {
        await api.post('/products', body);
        showToast('Đã thêm sản phẩm');
      }
      navigate('/products');
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      if (status === 404) {
        setNotFound(true);
      } else if ((status === 409 || status === 400) && data?.field) {
        setErrors((prev) => ({ ...prev, [data.field]: data.message }));
      } else if (status === 409) {
        setErrors((prev) => ({ ...prev, sku: data?.message || 'SKU đã tồn tại' }));
      }
    } finally {
      setSaving(false);
    }
  }

  if (loadingProduct) {
    return (
      <div className="state-box" data-testid="loading">
        Đang tải thông tin sản phẩm...
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="state-box state-error" data-testid="error-message">
        <p>Không tìm thấy sản phẩm</p>
        <button type="button" onClick={() => navigate('/products')}>
          Quay về danh sách
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="toolbar">
        <h1>{id ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
      </div>

      <form onSubmit={handleSubmit} data-testid="product-form" className="form" noValidate>
        <div className="form-group">
          <label htmlFor="name">Tên sản phẩm</label>
          <input
            id="name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            placeholder="Nhập tên sản phẩm (3 - 100 ký tự)"
          />
          {errors.name && (
            <p className="error" data-testid="field-error-name">
              {errors.name}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="sku">SKU</label>
          <input
            id="sku"
            name="sku"
            type="text"
            value={form.sku}
            onChange={handleChange}
            placeholder="Ví dụ: VH-00001"
          />
          {errors.sku && (
            <p className="error" data-testid="field-error-sku">
              {errors.sku}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="category">Danh mục</label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option value="">-- Chọn danh mục --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="error" data-testid="field-error-category">
              {errors.category}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="price">Giá</label>
          <input
            id="price"
            name="price"
            type="number"
            value={form.price}
            onChange={handleChange}
            placeholder="Ví dụ: 135000"
          />
          {errors.price && (
            <p className="error" data-testid="field-error-price">
              {errors.price}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="stock">Tồn kho</label>
          <input
            id="stock"
            name="stock"
            type="number"
            value={form.stock}
            onChange={handleChange}
            placeholder="Ví dụ: 35"
          />
          {errors.stock && (
            <p className="error" data-testid="field-error-stock">
              {errors.stock}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="status">Trạng thái</label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="active">Đang phát hành</option>
            <option value="inactive">Ngừng phát hành</option>
          </select>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate('/products')}
            disabled={saving}
          >
            Huỷ
          </button>
          <button
            type="submit"
            className="btn-primary"
            data-testid="submit-button"
            disabled={saving}
          >
            {saving ? 'Đang lưu...' : 'Lưu'}
          </button>
        </div>
      </form>
    </div>
  );
}
