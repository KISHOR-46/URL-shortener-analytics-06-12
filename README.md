# URL Shortener with Analytics

A full-stack URL shortener with click tracking and an analytics dashboard.

## Tech stack
- Frontend: React + Vite
- Backend: Java 17+, Spring Boot 3.3.5, Spring Data JPA
- Database: MySQL 8+

## Features
- Create short links from long URLs
- Redirect short links to their original destinations
- Track total clicks and click timestamps
- Dashboard with all created links, click totals, and per-link analytics
- Copy short links and open original URLs
- Basic URL validation and duplicate-safe short-code generation

## 1. Create the database
Open MySQL Workbench and run:
```sql
CREATE DATABASE url_shortener_db;
```

## 2. Configure the backend
Edit `backend/src/main/resources/application.properties` and set your MySQL username/password.
Default configuration uses:
- database: `url_shortener_db`
- username: `root`
- password: `root`

## 3. Run the backend
Open a terminal in the `backend` folder:
```powershell
mvnd spring-boot:run
```
If Maven is installed instead:
```powershell
mvn spring-boot:run
```
Backend runs at `http://localhost:8080`.

## 4. Run the frontend
Open a second terminal in the `frontend` folder:
```powershell
npm install
npm run dev
```
Open the Vite URL shown in the terminal, usually `http://localhost:5173`.

## 5. Test
1. Paste a full URL such as `https://www.google.com`.
2. Click **Shorten URL**.
3. Copy/open the generated short link.
4. Open it in a browser; it redirects and records a click.
5. Refresh the dashboard to see updated analytics.

## API endpoints
- `POST /api/urls` — create a short URL. JSON: `{"originalUrl":"https://example.com"}`
- `GET /api/urls` — list all short URLs
- `GET /api/urls/{shortCode}/analytics` — analytics for one short URL
- `GET /{shortCode}` — track a click and redirect

The backend uses `ddl-auto=update` to create/update tables automatically.
