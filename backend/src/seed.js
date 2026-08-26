const db = require("./db");

console.log("Resetting database...");

db.exec(`
  DELETE FROM EngagementEvents;
  DELETE FROM Videos;
  DELETE FROM Products;

  DELETE FROM sqlite_sequence
  WHERE name IN ('Products', 'Videos', 'EngagementEvents');
`);

const insertProduct = db.prepare(`
  INSERT INTO Products (Name, Price)
  VALUES (?, ?)
`);

const insertVideo = db.prepare(`
  INSERT INTO Videos (ProductID, VideoURL, Title)
  VALUES (?, ?, ?)
`);

const insertEvent = db.prepare(`
  INSERT INTO EngagementEvents (VideoID, EventType, Timestamp)
  VALUES (?, ?, ?)
`);

const seed = db.transaction(() => {
  const products = [
    ["Wireless Headphones", 79.99],
    ["Smart Watch", 129.99],
    ["Running Shoes", 89.99],
    ["Travel Backpack", 59.99],
    ["Mechanical Keyboard", 109.99]
  ];

  const productIds = [];

  for (const [name, price] of products) {
    const result = insertProduct.run(name, price);
    productIds.push(result.lastInsertRowid);
  }

  const videos = [
    [
      productIds[0],
      "https://example.com/videos/headphones.mp4",
      "Wireless Headphones Demo"
    ],
    [
      productIds[1],
      "https://example.com/videos/watch.mp4",
      "Smart Watch Features"
    ],
    [
      productIds[2],
      "https://example.com/videos/shoes.mp4",
      "Running Shoes Review"
    ],
    [
      productIds[3],
      "https://example.com/videos/backpack.mp4",
      "Travel Backpack Showcase"
    ],
    [
      productIds[4],
      "https://example.com/videos/keyboard.mp4",
      "Mechanical Keyboard Review"
    ]
  ];

  const videoIds = [];

  for (const [productId, videoUrl, title] of videos) {
    const result = insertVideo.run(
      productId,
      videoUrl,
      title
    );

    videoIds.push(result.lastInsertRowid);
  }

  const events = [
    [videoIds[0], "view"],
    [videoIds[0], "view"],
    [videoIds[0], "view"],
    [videoIds[0], "click"],
    [videoIds[0], "click"],
    [videoIds[0], "add_to_cart"],

    [videoIds[1], "view"],
    [videoIds[1], "view"],
    [videoIds[1], "click"],
    [videoIds[1], "add_to_cart"],
    [videoIds[1], "add_to_cart"],

    [videoIds[2], "view"],
    [videoIds[2], "view"],
    [videoIds[2], "view"],
    [videoIds[2], "view"],
    [videoIds[2], "click"],

    [videoIds[3], "view"],
    [videoIds[3], "click"],
    [videoIds[3], "add_to_cart"],

    [videoIds[4], "view"],
    [videoIds[4], "view"],
    [videoIds[4], "view"],
    [videoIds[4], "click"]
  ];

  for (const [videoId, eventType] of events) {
    insertEvent.run(
      videoId,
      eventType,
      new Date().toISOString()
    );
  }
});

seed();

console.log("Database seeded successfully.");
console.log("Products: 5");
console.log("Videos: 5");
console.log("Engagement events: 23");

db.close();