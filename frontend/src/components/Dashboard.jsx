import { useCallback, useEffect, useState } from "react";
import { fetchVideoAnalytics, postEngagementEvent } from "../api";
import DataTable from "./DataTable";
import Pagination from "./Pagination";
import styles from "./Dashboard.module.css";

const PAGE_SIZE = 3;
const EVENT_TYPES = ["view", "click", "add_to_cart"];

function conversionRate(views, addToCarts) {
  if (!views) {
    return 0;
  }
  return (addToCarts / views) * 100;
}

export default function Dashboard() {
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [simulating, setSimulating] = useState(false);
  const [lastEvent, setLastEvent] = useState(null);

  const load = useCallback(async (nextPage) => {
    setStatus("loading");
    setError("");
    try {
      const result = await fetchVideoAnalytics({ page: nextPage, limit: PAGE_SIZE });
      const withRates = result.data.map((video) => ({
        ...video,
        conversionRate: conversionRate(video.views, video.addToCarts),
      }));
      setRows(withRates);
      setPagination(result.pagination);
      setStatus("ready");
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load(page);
  }, [load, page]);

  async function simulateTraffic() {
    setSimulating(true);
    setError("");
    try {
      const catalog = await fetchVideoAnalytics({ page: 1, limit: 50 });
      const videos = catalog.data;
      if (!videos.length) {
        throw new Error("No videos available to simulate traffic.");
      }
      const video = videos[Math.floor(Math.random() * videos.length)];
      const eventType = EVENT_TYPES[Math.floor(Math.random() * EVENT_TYPES.length)];
      const created = await postEngagementEvent({ videoId: video.id, eventType });
      setLastEvent({
        title: video.title,
        eventType: created.eventType,
      });
      await load(page);
    } catch (err) {
      setError(err.message);
    } finally {
      setSimulating(false);
    }
  }

  return (
    <section className={styles.panel} aria-labelledby="video-metrics-heading">
      <div className={styles.toolbar}>
        <div>
          <h2 id="video-metrics-heading" className={styles.heading}>
            Video performance
          </h2>
          <p className={styles.hint}>
            Conversion rate is calculated as (add to carts ÷ views) × 100.
          </p>
        </div>
        <button
          type="button"
          className={styles.simulate}
          onClick={simulateTraffic}
          disabled={simulating}
        >
          {simulating ? "Sending event…" : "Simulate Traffic"}
        </button>
      </div>

      {lastEvent ? (
        <p className={styles.notice} role="status">
          Recorded <strong>{formatEvent(lastEvent.eventType)}</strong> for “{lastEvent.title}”.
        </p>
      ) : null}

      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}

      <DataTable rows={rows} loading={status === "loading"} />

      <Pagination
        pagination={pagination}
        onPrevious={() => setPage((current) => Math.max(1, current - 1))}
        onNext={() =>
          setPage((current) =>
            pagination?.hasNext ? current + 1 : current
          )
        }
      />
    </section>
  );
}

function formatEvent(eventType) {
  if (eventType === "add_to_cart") {
    return "add to cart";
  }
  return eventType;
}
