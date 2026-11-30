import { Navigate, Route, Routes, Link } from 'react-router-dom';
import sampleProducts from './data/sample.js';
import ProductTable from './components/ProductTable.jsx';

function ProductListStatic() {
  const sorted = [...sampleProducts].sort((a, b) => b.id - a.id);
  return (
    <div>
      <div className="toolbar">
        <h1>Sản phẩm</h1>
        <button type="button" className="btn-primary" data-testid="add-button">
          Thêm sản phẩm
        </button>
      </div>
      <ProductTable products={sorted} />
    </div>
  );
}

export default function App() {
  return (
    <div className="app-wrapper">
      <header className="header">
        <div className="header-inner">
          <Link to="/products" className="brand-link">
            BookNest Admin
          </Link>
        </div>
      </header>
      <main className="main">
        <Routes>
          <Route path="/" element={<Navigate to="/products" replace />} />
          <Route path="/products" element={<ProductListStatic />} />
        </Routes>
      </main>
    </div>
  );
}
