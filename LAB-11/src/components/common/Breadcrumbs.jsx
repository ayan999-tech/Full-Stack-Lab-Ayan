import { Link } from "react-router-dom";

export function Breadcrumbs({ items }) {
  return (
    <nav className="container pt-4" aria-label="Breadcrumb">
      <ol className="breadcrumb">
        {items.map((item, index) => (
          <li
            className={`breadcrumb-item${index === items.length - 1 ? " active" : ""}`}
            key={`${item.label}-${index}`}
            aria-current={index === items.length - 1 ? "page" : undefined}
          >
            {item.to && index !== items.length - 1 ? (
              <Link to={item.to}>{item.label}</Link>
            ) : (
              item.label
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
