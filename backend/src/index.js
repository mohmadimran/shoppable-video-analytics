const express = require("express");
const cors = require("cors");

const db = require("./db");

const app = express();

const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: [
    'https://shoppable-video-tau.vercel.app/', 
    'http://localhost:5173'                 
  ],
  methods: ['GET', 'POST'],
  credentials: true
}));

app.use(express.json());

/*
|--------------------------------------------------------------------------
| Health Check
|--------------------------------------------------------------------------
*/

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "API is running"
  });
});

/*
|--------------------------------------------------------------------------
| POST /api/events
|--------------------------------------------------------------------------
|
| Payload:
| {
|   "videoId": 1,
|   "eventType": "view"
| }
|
*/

app.post("/api/events", (req, res) => {
  try {
    const { videoId, eventType } = req.body;

    // Validate videoId
    if (
      videoId === undefined ||
      videoId === null ||
      !Number.isInteger(Number(videoId))
    ) {
      return res.status(400).json({
        success: false,
        message: "videoId must be a valid number"
      });
    }

    const numericVideoId = Number(videoId);

    // Validate event type
    const allowedEventTypes = [
      "view",
      "click",
      "add_to_cart"
    ];

    if (!allowedEventTypes.includes(eventType)) {
      return res.status(400).json({
        success: false,
        message:
          "eventType must be one of: view, click, add_to_cart"
      });
    }

    // Check that video exists
    const video = db
      .prepare(
        `
          SELECT ID, Title
          FROM Videos
          WHERE ID = ?
        `
      )
      .get(numericVideoId);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: `Video with ID ${numericVideoId} not found`
      });
    }

    const timestamp = new Date().toISOString();

    const insertEvent = db.prepare(`
      INSERT INTO EngagementEvents (
        VideoID,
        EventType,
        Timestamp
      )
      VALUES (?, ?, ?)
    `);

    const result = insertEvent.run(
      numericVideoId,
      eventType,
      timestamp
    );

    const createdEvent = db
      .prepare(
        `
          SELECT
            ID,
            VideoID,
            EventType,
            Timestamp
          FROM EngagementEvents
          WHERE ID = ?
        `
      )
      .get(result.lastInsertRowid);

    return res.status(201).json({
      success: true,
      message: "Engagement event created successfully",
      data: createdEvent
    });
  } catch (error) {
    console.error("POST /api/events error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create engagement event"
    });
  }
});

/*
|--------------------------------------------------------------------------
| GET /api/analytics/videos
|--------------------------------------------------------------------------
|
| Query:
|
| ?page=1&limit=10
|
*/

app.get("/api/analytics/videos", (req, res) => {
  try {
    let page = Number.parseInt(req.query.page, 10) || 1;
    let limit = Number.parseInt(req.query.limit, 10) || 10;

    // Protect API from invalid pagination values
    if (page < 1) {
      page = 1;
    }

    if (limit < 1) {
      limit = 10;
    }

    // Maximum page size
    if (limit > 100) {
      limit = 100;
    }

    const offset = (page - 1) * limit;

    /*
     * Important:
     *
     * We use ONE LEFT JOIN from Videos -> EngagementEvents
     * and conditional aggregation.
     *
     * We do NOT separately join views, clicks and carts,
     * which could produce a cartesian multiplication such as:
     *
     * views × clicks × carts
     *
     * Instead:
     *
     * SUM(CASE WHEN EventType = 'view' THEN 1 ELSE 0 END)
     *
     * counts each event exactly once.
     */

    const videos = db
      .prepare(
        `
          SELECT
            v.ID AS id,
            v.Title AS title,
            v.VideoURL AS videoUrl,
            p.ID AS productId,
            p.Name AS productName,
            p.Price AS productPrice,

            COALESCE(
              SUM(
                CASE
                  WHEN e.EventType = 'view'
                  THEN 1
                  ELSE 0
                END
              ),
              0
            ) AS views,

            COALESCE(
              SUM(
                CASE
                  WHEN e.EventType = 'click'
                  THEN 1
                  ELSE 0
                END
              ),
              0
            ) AS clicks,

            COALESCE(
              SUM(
                CASE
                  WHEN e.EventType = 'add_to_cart'
                  THEN 1
                  ELSE 0
                END
              ),
              0
            ) AS conversions

          FROM Videos v

          INNER JOIN Products p
            ON p.ID = v.ProductID

          LEFT JOIN EngagementEvents e
            ON e.VideoID = v.ID

          GROUP BY
            v.ID,
            v.Title,
            v.VideoURL,
            p.ID,
            p.Name,
            p.Price

          ORDER BY v.ID ASC

          LIMIT ? OFFSET ?
        `
      )
      .all(limit, offset);

    const totalResult = db
      .prepare(
        `
          SELECT COUNT(*) AS total
          FROM Videos
        `
      )
      .get();

    const total = totalResult.total;

    const totalPages =
      total === 0 ? 0 : Math.ceil(total / limit);

    return res.json({
      success: true,
      data: videos.map((video) => ({
        ...video,
        views: Number(video.views),
        clicks: Number(video.clicks),
        conversions: Number(video.conversions)
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1
      }
    });
  } catch (error) {
    console.error(
      "GET /api/analytics/videos error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch video analytics"
    });
  }
});

/*
|--------------------------------------------------------------------------
| 404 Handler
|--------------------------------------------------------------------------
*/

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`
  });
});

/*
|--------------------------------------------------------------------------
| Global Error Handler
|--------------------------------------------------------------------------
*/

app.use((error, req, res, next) => {
  console.error("Unhandled error:", error);

  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
});

/*
|--------------------------------------------------------------------------
| Start Server
|--------------------------------------------------------------------------
*/

app.listen(PORT, () => {
  console.log(
    `Backend server running on http://localhost:${PORT}`
  );
});
