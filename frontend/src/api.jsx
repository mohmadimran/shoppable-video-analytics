const API_BASE_URL = "https://shoppable-video-analytics-anha.onrender.com/api";

/*
|--------------------------------------------------------------------------
| Get video analytics
|--------------------------------------------------------------------------
*/

export async function getVideoAnalytics(
  page = 1,
  limit = 5
) {
  const response = await fetch(
    `${API_BASE_URL}/analytics/videos?page=${page}&limit=${limit}`
  );
  
  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Failed to fetch analytics"
    );
  }

  return result;
}

/*
|--------------------------------------------------------------------------
| Send engagement event
|--------------------------------------------------------------------------
*/

export async function createEngagementEvent(
  videoId,
  eventType
) {
  const response = await fetch(
    `${API_BASE_URL}/events`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        videoId,
        eventType
      })
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Failed to create event"
    );
  }

  return result;
}
