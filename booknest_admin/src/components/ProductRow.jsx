import { useNavigate } from 'react-router-dom';
import { categoryNames } from '../data/sample.js';

export default function ProductRow({ product, categoriesMap = {}, onDelete }) {
  const navigate = useNavigate();

  const priceNum = Number(product.price) || 0;
  const formattedPrice = `${new Intl.NumberFormat('vi-VN').format(priceNum)} ₫`;
  const isActive = product.status === 'active';
  const categoryLabel =
    categoriesMap[product.category] ||
    categoryNames[product.category] ||
    product.category;

  return (
    <tr data-testid="product-row" className="row">
      <td data-label="Tên" className="cell-name">
        <span className="cell-value">{product.name}</span>
      </td>
      <td data-label="SKU">
        <span className="cell-value">{product.sku}</span>
      </td>
      <td data-label="Danh mục">
        <span className="cell-value">{categoryLabel}</span>
      </td>
      <td data-label="Giá">
        <span className="cell-value">{formattedPrice}</span>
      </td>
      <td data-label="Tồn kho">
        {Number(product.stock) === 0 ? (
          <span className="danger">Hết sách</span>
        ) : (
          <span className="cell-value">{product.stock}</span>
        )}
      </td>
      <td data-label="Trạng thái">
        <span
          data-testid="product-status"
          className={isActive ? 'tag tag-active' : 'tag tag-inactive'}
        >
          {isActive ? 'Đang phát hành' : 'Ngừng phát hành'}
        </span>
      </td>
      <td data-label="Thao tác">
        <div className="row-actions">
          <button
            type="button"
            className="btn-edit"
            data-testid="edit-button"
            onClick={() => navigate(`/products/${product.id}/edit`)}
          >
            Sửa
          </button>
          <button
            type="button"
            className="btn-delete"
            data-testid="delete-button"
            onClick={() => onDelete && onDelete(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}
