import ProductRow from './ProductRow.jsx';

export default function ProductTable({ products = [], categoriesMap = {}, onDelete }) {
  return (
    <div className="table-wrap">
      <table className="table" data-testid="product-table">
        <thead>
          <tr>
            <th>Tên</th>
            <th>SKU</th>
            <th>Danh mục</th>
            <th>Giá</th>
            <th>Tồn kho</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {products.map((item) => (
            <ProductRow
              key={item.id}
              product={item}
              categoriesMap={categoriesMap}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
