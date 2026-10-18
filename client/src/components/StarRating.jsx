import { useState } from "react";
import { FaStar } from "react-icons/fa";

export const ratingLabels = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

export default function StarRating({ value = 0, onChange, readOnly = false, size = 24 }) {
  const [hover, setHover] = useState(0);
  const active = hover || value;

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={readOnly}
          onMouseEnter={() => !readOnly && setHover(n)}
          onMouseLeave={() => !readOnly && setHover(0)}
          onClick={() => onChange && onChange(n)}
          className={`transition-transform ${
            readOnly ? "cursor-default" : "cursor-pointer hover:scale-125"
          }`}
        >
          <FaStar
            size={size}
            style={{ color: n <= active ? "#d4a63a" : "#cbd5e1" }}
            className="transition-colors duration-200"
          />
        </button>
      ))}
    </div>
  );
}