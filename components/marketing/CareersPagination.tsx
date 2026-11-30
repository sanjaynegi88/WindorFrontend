"use client";

import React, { useState } from "react";

export function CareersPagination() {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = 5;

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="open-roles-pagination-wrap" style={{ marginTop: "40px" }}>
      <div className="open-roles-pagination" style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "10px" }}>
        <button
          type="button"
          className="page-prev btn secondary"
          disabled={currentPage <= 1}
          onClick={() => handlePageChange(currentPage - 1)}
          style={{ opacity: currentPage <= 1 ? 0.5 : 1 }}
        >
          Previous
        </button>
        <div className="page-numbers" style={{ display: "flex", gap: "6px" }}>
          {[1, 2, 3].map((page) => (
            <button
              key={page}
              type="button"
              className={`page-num ${currentPage === page ? "active" : ""}`}
              onClick={() => handlePageChange(page)}
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "6px",
                border: "1px solid #ddd",
                backgroundColor: currentPage === page ? "#1CA7A6" : "#fff",
                color: currentPage === page ? "#fff" : "#333",
                cursor: "pointer",
              }}
            >
              {page}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="page-next btn secondary"
          disabled={currentPage >= totalPages}
          onClick={() => handlePageChange(currentPage + 1)}
          style={{ opacity: currentPage >= totalPages ? 0.5 : 1 }}
        >
          Next
        </button>
      </div>
    </div>
  );
}
