import { useCallback, useEffect, useState } from "react";

import Header from "./components/header/Header";
import AnalyticsTable from "./components/anylitics/AnalyticsTable";
import Pagination from "./components/pagination/Pagination";

import {
  createEngagementEvent,
  getVideoAnalytics
} from "./api";

import styles from "./App.module.css";

const PAGE_SIZE = 5;

const EVENT_TYPES = [
  "view",
  "click",
  "add_to_cart"
];

function App() {
  const [videos, setVideos] = useState([]);

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false
  });

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [isSimulating, setIsSimulating] =
    useState(false);

  /*
   * Fetch analytics
   */
  const fetchAnalytics = useCallback(
    async (currentPage = page) => {
      try {
        setLoading(true);
        setError("");

        const result = await getVideoAnalytics(
          currentPage,
          PAGE_SIZE
        );

        setVideos(result.data);

        setPagination(result.pagination);
      } catch (error) {
        console.error(error);

        setError(
          error.message ||
            "Unable to load analytics"
        );
      } finally {
        setLoading(false);
      }
    },
    [page]
  );

  /*
   * Initial load and page changes
   */
  useEffect(() => {
    fetchAnalytics(page);
  }, [page, fetchAnalytics]);

  /*
   * Simulate random traffic
   */
  const handleSimulateTraffic = async () => {
    try {
      if (pagination.total === 0) {
        return;
      }

      setIsSimulating(true);
      setError("");

      /*
       * The current page only contains PAGE_SIZE videos.
       *
       * Since the requirement is to select a random video ID,
       * fetch all videos when necessary by requesting a large
       * limit. The backend allows a maximum of 100.
       */
      const allVideosResult =
        await getVideoAnalytics(1, 100);

      const allVideos =
        allVideosResult.data;

      if (allVideos.length === 0) {
        return;
      }

      const randomVideo =
        allVideos[
          Math.floor(
            Math.random() * allVideos.length
          )
        ];

      const randomEventType =
        EVENT_TYPES[
          Math.floor(
            Math.random() *
              EVENT_TYPES.length
          )
        ];

      await createEngagementEvent(
        randomVideo.id,
        randomEventType
      );

      /*
       * Refresh the current page after successful
       * event ingestion.
       */
      await fetchAnalytics(page);
    } catch (error) {
      console.error(error);

      setError(
        error.message ||
          "Failed to simulate traffic"
      );
    } finally {
      setIsSimulating(false);
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1) {
      return;
    }

    if (
      pagination.totalPages > 0 &&
      newPage > pagination.totalPages
    ) {
      return;
    }

    setPage(newPage);
  };

  return (
    <div className={styles.app}>
      <Header
        onSimulate={handleSimulateTraffic}
        isSimulating={isSimulating}
      />

      <main className={styles.main}>
        <section className={styles.intro}>
          <div>
            <h2>Video Performance</h2>

            <p>
              Monitor engagement and conversion
              performance across your shoppable
              videos.
            </p>
          </div>

          <div className={styles.totalVideos}>
            <span>Total Videos</span>
            <strong>{pagination.total}</strong>
          </div>
        </section>

        {error && (
          <div className={styles.error}>
            {error}
          </div>
        )}

        <section aria-label="Video analytics">
          <AnalyticsTable
            videos={videos}
            loading={loading}
          />

          {!loading && (
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              hasNextPage={
                pagination.hasNextPage
              }
              hasPreviousPage={
                pagination.hasPreviousPage
              }
              onPageChange={handlePageChange}
            />
          )}
        </section>
      </main>
    </div>
  );
}

export default App;