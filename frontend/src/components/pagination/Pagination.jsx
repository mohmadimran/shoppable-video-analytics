import styles from "./Pagination.module.css";

function Pagination({
  page,
  totalPages,
  hasNextPage,
  hasPreviousPage,
  onPageChange
}) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav
      className={styles.pagination}
      aria-label="Video analytics pagination"
    >
      <button
        type="button"
        disabled={!hasPreviousPage}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </button>

      <span>
        Page <strong>{page}</strong> of{" "}
        <strong>{totalPages}</strong>
      </span>

      <button
        type="button"
        disabled={!hasNextPage}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </nav>
  );
}

export default Pagination;