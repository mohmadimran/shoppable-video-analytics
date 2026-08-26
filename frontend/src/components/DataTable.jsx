import styles from "./DataTable.module.css";

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

function formatRate(value) {
  return `${value.toFixed(1)}%`;
}

export default function DataTable({ rows, loading }) {
  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <caption className={styles.caption}>
          Aggregated engagement for each shoppable video
        </caption>
        <thead>
          <tr>
            <th scope="col">Video</th>
            <th scope="col">Product</th>
            <th scope="col" className={styles.numeric}>
              Views
            </th>
            <th scope="col" className={styles.numeric}>
              Clicks
            </th>
            <th scope="col" className={styles.numeric}>
              Conversions
            </th>
            <th scope="col" className={styles.numeric}>
              Conversion Rate
            </th>
          </tr>
        </thead>
        <tbody>
          {loading && !rows.length ? (
            <tr>
              <td colSpan={6}>Loading analytics…</td>
            </tr>
          ) : null}
          {!loading && !rows.length ? (
            <tr>
              <td colSpan={6}>No videos found.</td>
            </tr>
          ) : null}
          {rows.map((row) => (
            <tr key={row.id}>
              <th scope="row">
                <span className={styles.videoTitle}>{row.title}</span>
                <span className={styles.meta}>ID {row.id}</span>
              </th>
              <td>
                <span>{row.productName}</span>
                <span className={styles.meta}>{formatCurrency(row.productPrice)}</span>
              </td>
              <td className={styles.numeric}>{row.views}</td>
              <td className={styles.numeric}>{row.clicks}</td>
              <td className={styles.numeric}>{row.addToCarts}</td>
              <td className={styles.numeric}>{formatRate(row.conversionRate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
