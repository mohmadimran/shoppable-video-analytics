## Session 1: Project Scaffolding & Initial Implementation

1. **Tool Used**: ChatGPT (GPT-4o)
2. **The Context/Task**: Generating the initial project structure, SQLite schema setup, Express API endpoints, and the React frontend with modular styling.
3. **Exact Prompt Used**:
   > You are an expert full-stack engineer. I need you to build a **Shoppable Video Analytics Dashboard** consisting of a Node.js/Express backend API (using SQLite) and a React frontend. 
   > 
   > Follow these constraints strictly:
   > 1. Styling Constraint: DO NOT use Tailwind CSS. Use clean, semantic HTML paired with Modular CSS, SCSS, or Styled-Components. 
   > 2. Database Constraint: Use SQLite with a normalized SQL database schema.
   > 
   > Please generate the complete source code for the following project structure:
   > 
   > ---
   > 
   > ### 1. Database & Backend API (Node.js / Express + SQLite)
   > 
   > Initialize a SQLite database with the following entities:
   > - **Products**: `ID` (Primary Key), `Name`, `Price`, `CreatedAt`
   > - **Videos**: `ID` (Primary Key), `ProductID` (Foreign Key referencing Products.ID), `VideoURL`, `Title`
   > - **EngagementEvents**: `ID` (Primary Key), `VideoID` (Foreign Key referencing Videos.ID), `EventType` (enum/text: 'view', 'click', 'add_to_cart'), `Timestamp`
   > 
   > Implement the following REST API endpoints with clean error handling:
   > 1. `POST /api/events`: Ingests a new engagement event (simulate webhook traffic). Expects payload: `{ videoId: number, eventType: 'view' | 'click' | 'add_to_cart' }`. Timestamp should default to current time.
   > 2. `GET /api/analytics/videos`: Returns a list of videos aggregated with their total views, clicks, and add_to_cart conversions. Must support basic offset-based pagination (`page` and `limit` query parameters). Ensure the SQL aggregation prevents a cartesian product error and accurately counts each event type per video.
   > 
   > Include a seed script to populate the database with at least 5 products, 5 videos, and a handful of mock engagement events so the application works out of the box.
   > 
   > ---
   > 
   > ### 2. Frontend Dashboard (React)
   > 
   > Build a clean, responsive layout using semantic HTML and custom CSS Modules or styled-components.
   > Features required:
   > - **Data Table**: Displays the videos and their aggregated metrics (Views, Clicks, Conversions) fetched from the backend. Include pagination controls at the bottom.
   > - **Conversion Rate Column**: Calculate and display the conversion rate directly on the frontend using the formula: `(Add to Carts / Views) * 100`. Handle cases where Views are 0 gracefully to avoid NaN/Infinity.
   > - **"Simulate Traffic" Button**: A button that, when clicked, selects a random video ID and a random event type ('view', 'click', 'add_to_cart'), and fires a payload to the `POST /api/events` endpoint. Automatically trigger a refresh of the data table after a successful response.
   > 
   > ---
   > 
   > ### Output Requirements
   > Provide the implementation in a clean file structure. Organize it into a `/backend` directory (e.g., `server.js`, `database.js`) and a `/frontend` directory (e.g., `App.js`, components, CSS files). Provide short, clear instructions on how to install dependencies and run both servers.

4. **Outcome & Adjustments**: 
   * The AI successfully generated a decoupled Express backend and React frontend. The aggregation query correctly used conditional `SUM(CASE WHEN...)` statements to accurately count events without hitting a cartesian product. I manually updated the React frontend to add loading states during the traffic simulation fetch requests.
