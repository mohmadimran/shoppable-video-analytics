const path = require("path");
const fs = require("fs");
const Database = require("better-sqlite3");

const dataDirectory = path.join(__dirname, "data");

if (!fs.existsSync(dataDirectory)) {
  fs.mkdirSync(dataDirectory, { recursive: true });
}

const databasePath = path.join(dataDirectory, "shoppable-video.db");

const db = new Database(databasePath);

// Recommended SQLite settings
db.pragma("foreign_keys = ON");
db.pragma("journal_mode = WAL");

// Create normalized schema
db.exec(`
  CREATE TABLE IF NOT EXISTS Products (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL,
    Price REAL NOT NULL CHECK (Price >= 0),
    CreatedAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS Videos (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    ProductID INTEGER NOT NULL,
    VideoURL TEXT NOT NULL,
    Title TEXT NOT NULL,

    FOREIGN KEY (ProductID)
      REFERENCES Products(ID)
      ON DELETE CASCADE
      ON UPDATE CASCADE
  );

  CREATE TABLE IF NOT EXISTS EngagementEvents (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    VideoID INTEGER NOT NULL,
    EventType TEXT NOT NULL CHECK (
      EventType IN ('view', 'click', 'add_to_cart')
    ),
    Timestamp TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (VideoID)
      REFERENCES Videos(ID)
      ON DELETE CASCADE
      ON UPDATE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_videos_product_id
    ON Videos(ProductID);

  CREATE INDEX IF NOT EXISTS idx_events_video_id
    ON EngagementEvents(VideoID);

  CREATE INDEX IF NOT EXISTS idx_events_type
    ON EngagementEvents(EventType);

  CREATE INDEX IF NOT EXISTS idx_events_video_type
    ON EngagementEvents(VideoID, EventType);
`);

module.exports = db;