/** Fine vertical grid lines behind the page (Soft Galaxy reference). Purely decorative. */
export default function PageGrid() {
  return (
    <div aria-hidden="true" className="page-grid">
      <div>{Array.from({ length: 6 }, (_, i) => <span key={i} />)}</div>
    </div>
  );
}
