import styles from "./AnalyticsTable.module.css";

function formatConversionRate(conversions, views) {
  if (!views || views === 0) {
    return "0.00%";
  }

  const rate = (conversions / views) * 100;

  return `${rate.toFixed(2)}%`;
}

function AnalyticsTable({
  videos,
  loading
}) {
  if (loading) {
    return (
      <div className={styles.status}>
        Loading analytics...
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className={styles.status}>
        No videos found.
      </div>
    );
  }

  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Video</th>
            <th>Product</th>
            <th>Price</th>
            <th>Views</th>
            <th>Clicks</th>
            <th>Conversions</th>
            <th>Conversion Rate</th>
          </tr>
        </thead>

        <tbody>
          {videos.map((video) => (
            <tr key={video.id}>
              <td>
                <div className={styles.videoInfo}>
                  <strong>{video.title}</strong>

                  <span>
                    Video #{video.id}
                  </span>
                </div>
              </td>

              <td>{video.productName}</td>

              <td>
                ${Number(video.productPrice).toFixed(2)}
              </td>

              <td>
                <span className={styles.metric}>
                  {video.views}
                </span>
              </td>

              <td>
                <span className={styles.metric}>
                  {video.clicks}
                </span>
              </td>

              <td>
                <span className={styles.conversionBadge}>
                  {video.conversions}
                </span>
              </td>

              <td>
                <strong>
                  {formatConversionRate(
                    video.conversions,
                    video.views
                  )}
                </strong>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AnalyticsTable;