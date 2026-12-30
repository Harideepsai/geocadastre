---
title: "3D Geocadastre: Volumetric Property & Land Parcel Management System"
project_code: "SIH26011"
domain: "Smart India Hackathon 2026 — Urban Land Governance & 3D Cadastre (MoHUA / DoLR)"
standards:
  - "ISO 19152 (Land Administration Domain Model - LADM)"
  - "Bhu-Aadhaar / 3D ULPIN (Unique Land Parcel Identification Number)"
  - "EGM2008 Vertical Orthometric Datum"
  - "EPSG:4326 (WGS 84) / PostGIS Geography"
architecture: "Full-Stack TypeScript (React 19 + Vite 6 + Three.js + Leaflet/CARTO + Express 4 + PostgreSQL/PostGIS)"
entry_points:
  server: "backend/src/server.ts"
  client: "frontend/app/main.tsx"
  database_schema: "database/supabaseSchema.sql"
  rbac_policies: "database/supabaseRBAC.sql"
  deployment: "render.yaml"
verified_commit: "082d7f0"
verification_status:
  typecheck: "npm run lint (tsc --noEmit) -> PASS (exit 0)"
  build: "npm run build (1,773 modules, 97.28 kB entry JS, 131.8 kB server.cjs) -> PASS"
  runtime_qa: "Live API + headless Edge CDP (1440x900 & 375x812) -> PASS"
---

# 3D Geocadastre: Volumetric Property & Land Parcel Management System

> **Hackathon Quick Summary:** A full-stack **3D Spatial Cadastre & Digital Twin Platform** (`SIH26011`) that upgrades flat 2D land records into **ISO 19152 LADM–compliant 3D volumetric property units** with automated **3D ULPIN generation**, **sub-surface utility clash detection**, **AI/CV 2D-blueprint-to-3D extrusion**, **LiDAR/drone photogrammetry ingestion**, **CARTO/Leaflet GIS mapping**, and **5-tier government RBAC workflows**.

---

## 1. Executive Summary & Problem–Solution Alignment

### 1.1 The Real-World Problem
Conventional land registries and GIS portals (such as 2D parcel maps and 14-digit 2D ULPINs) treat land as a flat polygon. In dense urban environments, that abstraction breaks down:
- **Vertical Multi-Ownership:** High-rise apartments, mixed-use podiums, and air-rights developments share a single 2D footprint but own distinct 3D volumes across elevations.
- **Hidden Sub-Surface Conflicts:** Deep basements, pile foundations, metro tunnels, high-pressure gas mains, water lines, and underground power conduits intersect in 3D space without automated pre-approval checks.
- **Fragmented Institutional Silos:** Surveyors, Town Planners (ULB), Sub-Registrars (SRO), and Citizens work across disconnected tools—causing manual blueprint measurements, inconsistent deed-to-geometry validation, and opaque title checks.

### 1.2 Our Solution
The **3D Geocadastre Platform** models, validates, visualizes, and persists urban parcels as true **3D volumetric strata**:
1. **3D ULPIN & Vertical Strata Addressing:** Extends the 14-digit Bhu-Aadhaar parcel ID with strata classification (`SUB`, `SURF`, `AIR`), floor level (`B2..G..F99`), unit code, and `EGM2008` vertical elevation datum (`backend/src/services/ulpinEngine.ts`).
2. **Interactive WebGL 3D Digital Twin:** Renders multi-storey buildings, exploded floor slabs, X-ray/wireframe modes, raycasted unit inspection, and underground utility corridors in Three.js (`frontend/components/ThreeCanvas.tsx`).
3. **Automated 3D Sub-Surface Clash Detection:** Computes 3D Axis-Aligned Bounding Box (AABB) intersections and cylindrical buffer clearances against municipal utilities (`backend/src/services/clashDetector.ts`).
4. **AI + Computer Vision Blueprint-to-3D Pipeline:** Extracts outer perimeters, multi-wing archetypes, and inner courtyard voids from 2D architectural plans using Google Gemini multimodal extraction with deterministic CV contour-tracing fallback (`backend/src/server.ts`, `frontend/lib/utils/blueprintProcessor.ts`).
5. **Surveyor LiDAR & Drone Photogrammetry Ingestion:** Parses ASCII XYZ/LAS/PTS point clouds and previews drone flight trajectories alongside procedural binary `.glb` synthesis (`frontend/lib/utils/pointCloudParser.ts`, `backend/src/utils/glbBuilder.ts`).
6. **Synchronized 2D GIS + 3D Workflow:** Combines Leaflet + server-proxied CARTO basemaps/LDS geocoding with seamless cross-portal building handoffs across 5 government RBAC personas.

### 1.3 Measurable Impact & Key Metrics

| Dimension | Legacy 2D Cadastre | 3D Geocadastre (`SIH26011`) | Evidence in Codebase |
| :--- | :--- | :--- | :--- |
| **Spatial Representation** | Flat 2D surface polygon | 3D volumetric bounds (`bottom_height`, `top_height`, `width`, `length`, `x/y_offset`) | `database/supabaseSchema.sql`, `backend/src/types.ts` |
| **Parcel Identification** | 14-digit 2D ULPIN | `[14-digit Parcel]-[SUB\|SURF\|AIR]-[Level]-[Unit]-[Z-Datum]` | `backend/src/services/ulpinEngine.ts` |
| **Utility Safety Audit** | Manual 2D plan overlay | Automated 3D AABB + cylindrical buffer clash detection | `backend/src/services/clashDetector.ts` |
| **3D Asset Portability** | Proprietary desktop CAD only | Procedural & uploaded binary `.glb` with SHA-256 checksums | `backend/src/utils/glbBuilder.ts`, `database/3d_files/` |
| **Frontend Performance** | Monolithic `1,886.08 kB` JS bundle | Code-split `97.28 kB` entry JS (`26.40 kB` gzip) + lazy views | `vite.config.ts`, `frontend/app/App.tsx` |
| **Deployment Footprint** | Multi-service manual setup | Single Express + Vite/esbuild bundle (`131.8 kB` `dist/server.cjs`) | `package.json`, `render.yaml` |

---

## 2. Innovation, Standards & Technical Depth

### 2.1 ISO 19152 LADM & Bhu-Aadhaar 3D ULPIN Standard
Implemented in `backend/src/services/ulpinEngine.ts` (`generate3DULPIN`, `parse3DULPIN`) and re-exported to the frontend via `frontend/lib/services/ulpinEngine.ts`:

```text
[14-digit Geohash Parcel ID]-[Vertical Strata]-[Level Code]-[Unit ID]-[Z-Datum]
```

- **Example (Airspace Apartment):** `78541003174433-AIR-F02-U203-Z+06.0M_EGM08`
- **Example (Subterranean Parking):** `78541003174433-SUB-B1-UPARK-Z-03.0M_EGM08`
- **Vertical Strata Rules (`getVerticalStrata`):**
  - `SUB` (*Subterranean*): `topHeight <= 0.05` or `floorNumber < 0` (basements, underground parking, utility tunnels).
  - `SURF` (*Surface*): `floorNumber === 0` or `bottomHeight <= 0.1 && topHeight <= 3.6` (ground/stilt level, security cabins).
  - `AIR` (*Super-Surface / Airspace*): Elevated residential and commercial units above ground datum.
- **Administrative Companion Format (`backend/python/cadastre_processor.py`):** Also supports hierarchical administrative ULPIN synthesis (`IND-TS-HYD-SER-MAD-3127-F04-U402-Z12_15`) alongside geometric centroid and volumetric calculations.

### 2.2 3D Sub-Surface Clash Detection Engine
Implemented in `backend/src/services/clashDetector.ts` (`runClashDetectionAudit`) and wired to both `POST /api/clash-detection/:buildingId` and Town Planner workflows (`frontend/components/PlannerQueueView.tsx`):
- Models municipal underground utilities (`underground_assets`) including water mains, high-pressure gas lines, storm sewers, power conduits, and metro rail corridors with depth bounds and statutory safety buffer radii.
- Evaluates 3D spatial overlap between subterranean building structures (`SUB` units / basements) and utility corridors, returning structured clearances, warnings, or critical clash alerts before ULB Town Planning sign-off.
- Hybrid execution: backend-persisted buildings query Express (`POST /api/clash-detection/:buildingId`), while draft client-only buildings run the identical shared engine locally without generating failing HTTP 404 requests.

### 2.3 Algorithmic 2D Blueprint-to-3D Extrusion & AI Feature Extraction
Implemented across `POST /api/ai/extract-footprint`, `POST /api/ai/segment-floors` (`backend/src/server.ts`), and `frontend/lib/utils/blueprintProcessor.ts`:
- **Gemini Multimodal Path:** When `GEMINI_API_KEY` is configured, analyzes uploaded architectural blueprints or aerial imagery to return structured JSON containing `footprintWidth`, `footprintLength`, `estimatedFloors`, `estimatedHeight`, `shapeArchetype` (`tri_radial_y`, `cruciform_x`, `h_shape`, `custom_cv`, `box_rectangular`), `outerPolygon` perimeter vertices, `courtyardHoles`, `wings`, and basement parameters.
- **Deterministic Computer Vision Fallback:** When offline or without an API key, `blueprintProcessor.ts` performs client-side contour tracing and courtyard void extraction with safe `URL.revokeObjectURL` memory cleanup.

### 2.4 Procedural Binary `.glb` Synthesis & LiDAR Ingestion
- **Custom Binary GLB Builder (`backend/src/utils/glbBuilder.ts`):** Synthesizes valid glTF 2.0 binary (`.glb`) buffers directly in TypeScript/Node or browser memory without external CAD binaries, complete with SHA-256 integrity checksums.
- **Point Cloud & Drone Previews:** `frontend/lib/utils/pointCloudParser.ts` and `dronePhotogrammetry.ts` parse XYZ/LAS/PTS datasets and render interactive WebGL previews (`PointCloudPreviewCanvas.tsx`, `DroneFlightPreviewCanvas.tsx`) using `createSafeWebGLRenderer` and `webglcontextlost` recovery (`webglUtils.ts`).

### 2.5 Server-Side CARTO Basemaps & LDS Geocoding Integration
- **Zero-Exposure Tile Proxy:** `GET /api/tiles/carto/:style/:z/:x/:yFile` (`voyager`, `positron`, `dark_matter`, with `@2x` retina support) proxies CARTO basemaps server-side using `CARTO_API_TOKEN` from `.env` so API credentials never enter client JS bundles (`frontend/components/LeafletMap.tsx`, `frontend/components/ParcelMapPicker.tsx`).
- **Modular Geocoding & Maps URL Resolver:** `POST /api/geocode` integrates CARTO Location Data Services (`/v3/lds/geocoding/geocode`) with a deterministic Indian metro locality fallback, while `app.all('/api/resolve-maps-url')` resolves Google Maps share links, `@lat,lng`, `!3d/!4d` pins, and DMS coordinates across both `GET` and `POST`.

---

## 3. System Architecture & Verified Repository Map

```text
+-----------------------------------------------------------------------------------+
|                        React 19 + TypeScript Frontend (Vite 6)                    |
|  Lazy-loaded 5-Role Portals | Three.js 3D WebGL Twin | Leaflet + CARTO 2D GIS     |
+-----------------------------------------+-----------------------------------------+
                                          | REST JSON + Binary GLB + Tile Proxy
                                          v
+-----------------------------------------------------------------------------------+
|                    Express 4 Backend (backend/src/server.ts -> dist/server.cjs)  |
|  3D ULPIN Engine | 3D Clash Detector | GLB Builder | CARTO Proxy/LDS | Gemini AI  |
+-------------------+---------------------------------------------+-----------------+
                    |                                             |
                    v                                             v
+---------------------------------------+     +-------------------------------------+
| Persistent Local Store & 3D Repo      |     | PostgreSQL + PostGIS 3D (Supabase)  |
| - database/cadastre_database.json     |     | - database/supabaseSchema.sql       |
| - database/3d_files/<survey>/*.glb    |     | - database/supabaseRBAC.sql (RLS)   |
+---------------------------------------+     +-------------------------------------+
```

### Repository Structure
- `frontend/app/` — `App.tsx` (root shell, RBAC role switcher, lazy-loaded tabs/modals), `main.tsx` (DOM mount + local `leaflet/dist/leaflet.css`), `index.css` (Tailwind CSS v4).
- `frontend/components/` — `CombinedDemoView.tsx`, `GeoCadastreApp.tsx`, `ThreeCanvas.tsx`, `LeafletMap.tsx`, `ParcelMapPicker.tsx`, `PropertyInfoPanel.tsx`, `PropertyDetailsView.tsx`, `PropertyRecordsView.tsx`, `BuildingDetailsView.tsx`, `DashboardView.tsx`, `SurveyorSubmissionsView.tsx`, `PlannerQueueView.tsx`, `SROQueueView.tsx`, `TacticalBuildingOverlay.tsx`, `ModelIngestionModal.tsx`, `Model3DPreview.tsx`, `DroneFlightPreviewCanvas.tsx`, `PointCloudPreviewCanvas.tsx`, `ValidationModal.tsx`, `SecurityGateOverlay.tsx`, `LocationSearchHeader.tsx`, `EditFlatModal.tsx`.
- `frontend/lib/` — `services/api.ts`, `services/cadastreService.ts`, `services/cadastreFileStorage.ts`, `supabaseClient.ts` (singleton `GoTrueClient`), `utils/blueprintProcessor.ts`, `utils/dronePhotogrammetry.ts`, `utils/pointCloudParser.ts`, `utils/webglUtils.ts`, plus `@backend/*` re-exports avoiding duplicate shared logic.
- `backend/src/` — `server.ts`, `types.ts`, `db/relationalStore.ts`, `services/clashDetector.ts`, `services/ulpinEngine.ts`, `utils/glbBuilder.ts`, `utils/keepAlive.ts`.
- `backend/python/` — `cadastre_processor.py`, `gis_converter.py`, `point_cloud_tools.py`, `requirements.txt`, `README.md` (dependency-free Python stdlib spatial utilities).
- `database/` — `cadastre_database.json`, `supabaseSchema.sql`, `supabaseRBAC.sql`, `supabaseSchema.sql.ts`, `README.md`, `3d_files/`.

---

## 4. Complete Technology Stack

| Layer | Technology & Version | Role in System |
| :--- | :--- | :--- |
| **Frontend UI** | React `^19.0.1`, TypeScript `~5.8.2`, Tailwind CSS `^4.1.14` (`@tailwindcss/vite`), Lucide React `^0.546.0` | Lazy-loaded 5-role portals, responsive 375px+ mobile layouts, institutional UI |
| **3D WebGL Engine** | Three.js `^0.185.1`, custom `GLBBuilder`, `GLTFLoader` | Interactive volumetric buildings, `PCFShadowMap`, on-demand rAF, recursive GPU cleanup (`disposeThreeObject`) |
| **2D GIS & Mapping** | Leaflet `^1.9.4`, CARTO Basemaps & LDS, ArcGIS Imagery / OSM | Parcel polygon overlays, draggable pin picking, Google Maps/DMS parsing, server-proxied CARTO tiles |
| **Data Parsing** | PapaParse `^5.7.0` | Surveyor CSV coordinate sequence ingestion |
| **Backend Server** | Node.js `>=18.0.0`, Express `^4.21.2`, TSX `^4.21.0`, esbuild `^0.25.0`, dotenv `^17.2.3` | REST APIs, Vite dev middleware, static SPA hosting, standalone `dist/server.cjs` production bundle |
| **Spatial Database** | PostgreSQL + PostGIS (`database/supabaseSchema.sql`), `@supabase/supabase-js` `^2.115.0` | `GEOGRAPHY(Point, 4326)` + `GIST` indexing, `ST_DWithin` radius queries, 5-tier RLS, atomic JSON persistence |
| **AI / Vision** | `@google/genai` `^2.4.0` (Gemini) + custom TypeScript CV (`blueprintProcessor.ts`) | Blueprint polygon & courtyard void extraction, floor segmentation |
| **Build & Deploy** | Vite `^6.2.3`, `render.yaml` | Vendor chunk splitting (`three`, `leaflet`, `supabase`, `react-vendor`, `papaparse`), Render cloud blueprint |

---

## 5. Database Architecture & PostGIS 3D Modeling

### 5.1 Nine-Table Relational Schema (`database/supabaseSchema.sql`)
```text
buildings ──┬── locations
            ├── floors ── property_units ──┬── vertical_geometries (bottom_height, top_height, width, length, height, x/y_offset)
            │                              ├── prototype_3d_property_ids
            │                              ├── property_records (IGRS deeds, SRO citations, market_value)
            │                              └── ownerships ── owners (Aadhaar/PAN verified)
            └── building3DFiles (JSON store / Supabase Storage GLB metadata & SHA-256)
```

- **Spatial Indexing & Radius RPC (`database/supabaseSchema.sql`):**
  - `buildings.geom` is stored as `GEOGRAPHY(Point, 4326)` generated from `(longitude, latitude)` and indexed with `CREATE INDEX idx_buildings_geom ON buildings USING GIST (geom)`.
  - `find_building_by_coordinates(search_lat, search_lng, search_radius_m)` executes `ST_DWithin` and `ST_Distance` to match parcels within a configurable radius (default `25.0m`).
- **Row-Level Security (`database/supabaseRBAC.sql`):** Enforces least-privilege SQL policies across Citizen, Surveyor, Town Planner, SRO, and Admin tiers.
- **Zero-Config Local Persistence (`backend/src/server.ts`):** `loadPersistedDatabase()` and `persistDatabase()` maintain atomic JSON state in `database/cadastre_database.json` and binary assets under `database/3d_files/<surveyNumber>/`.

---

## 6. Verified REST API Inventory (`backend/src/server.ts`)

| Category | Method & Route | Purpose |
| :--- | :--- | :--- |
| **Health & DB** | `GET /health`, `/healthz`, `/api/health` | Service liveness check for local and cloud probes |
| **State & Audit** | `GET /api/db/state`, `POST /api/db/reset`, `GET /api/validation-report` | Full relational state retrieval, demo reset, and topology/integrity validation |
| **Properties** | `GET /api/properties`, `GET /api/properties/:id`, `POST /api/properties`, `PUT /api/properties/:id` | Enriched unit CRUD with automatic 3D ULPIN generation and disk persistence |
| **Buildings & Owners** | `GET /api/buildings`, `PUT /api/buildings/:id`, `POST /api/buildings/ingest`, `GET/POST /api/owners`, `GET/POST /api/property-records` | Building registration, bulk floor/unit ingestion, owner & IGRS deed persistence |
| **3D Models & Files** | `POST/GET /api/buildings/:buildingId/3d-file`, `GET/DELETE /api/database/3d-files/:id`, `POST /api/files/store-3d`, `GET /api/files/3d/:surveyNumber/:fileName`, `GET /api/files/3d-catalog` | Binary `.glb`/3D asset storage, catalog listing, and path-traversal-protected file retrieval |
| **GIS & CARTO** | `GET /api/tiles/carto/:style/:z/:x/:yFile`, `POST /api/geocode`, `ALL /api/resolve-maps-url` | Server-side CARTO tile proxy, CARTO LDS geocoding, and Google Maps/DMS URL coordinate parser |
| **Sub-Surface Clash** | `GET/POST /api/underground-assets`, `GET/POST /api/clash-detection/:buildingId` | Municipal utility registry & 3D sub-surface collision audit |
| **AI Extraction** | `POST /api/ai/extract-footprint`, `POST /api/ai/segment-floors` | Gemini multimodal blueprint polygon/courtyard extraction & strata slicing |
| **API 404 Guard** | `ALL /api`, `ALL /api/*` | Returns structured JSON `404` for unknown API paths prior to SPA HTML fallback |

---

## 7. Engineering Rigor, Security & QA Verification

Following an end-to-end read-only multi-agent audit and verification pass, all **6 High** and **11 Medium** engineering issues were resolved and verified at commit `082d7f0`:

### 7.1 Security & Data Integrity Hardening
- **Path Traversal Protection:** `GET /api/files/3d/:surveyNumber/:fileName` sanitizes `fileName` (`path.basename` + whitelist) and enforces `path.resolve(fullPath).startsWith(resolvedSurveyDir + path.sep)`—blocking `..%2F..%2F..%2Fpackage.json` with HTTP `400`.
- **Credential Isolation:** `CARTO_API_TOKEN` and `GEMINI_API_KEY` remain strictly server-side in `.env` (gitignored), never bundled into `VITE_*` client assets.
- **Persistent Mutations & Clean API Errors:** Added `persistDatabase()` across `POST/PUT /api/properties`, `POST /api/owners`, `POST /api/property-records`, and `POST /api/underground-assets`, plus a strict JSON `404` handler for `/api/*`.

### 7.2 Performance, WebGL & UI/UX Verification
- **94.8% Entry JS Reduction:** Code-splitting via `React.lazy()` + `Suspense` (`App.tsx`) and `manualChunks` (`vite.config.ts`) reduced the initial JS entry chunk from **`1,886.08 kB`** (`496.36 kB` gzip) to **`97.28 kB`** (`26.40 kB` gzip), splitting `three` (`684.81 kB`), `supabase` (`226.69 kB`), `react-vendor` (`223.19 kB`), `leaflet` (`149.66 kB`), `papaparse` (`18.93 kB`), and lazy view chunks.
- **GPU Memory & Rendering Safety:** Unified recursive geometry/material/texture cleanup (`disposeThreeObject` in `webglUtils.ts`), upgraded `PCFSoftShadowMap` to `PCFShadowMap`, replaced idle 60fps loops with coalesced on-demand rendering, and enforced `URL.revokeObjectURL` cleanup.
- **Form, Routing & Mobile Verification:** Fixed `PropertyInfoPanel` unit-switch state syncing and negative subterranean elevation bounds (`min="-100"`), eliminated client-only `B003` 404 clash calls, wired building-to-map tab handoffs, consolidated Supabase into a single `GoTrueClient`, and resolved horizontal overflow across `375x812` mobile viewports.

### 7.3 Verified Build & Test Results
- `npm run lint` (`tsc --noEmit`): **PASS** (exit `0`, zero TypeScript errors).
- `npm run build` (`vite build` + `esbuild`): **PASS** (`1,773` modules in `7.63s`; `dist/server.cjs` = `131.8 kB`).
- **Live Server & Headless Edge CDP (`1440x900` & `375x812`):** All High/Medium API, form submission, routing, persistence, bundle, and mobile layout checks passed with zero `GoTrueClient` warnings, zero `PCFSoftShadowMap` warnings, and zero uncaught runtime exceptions.

---

## 8. Five-Role Government Workflow Walkthrough

1. **Access Gate (`SecurityGateOverlay.tsx`):** Role-aware institutional entry protecting operational portals.
2. **Licensed Surveyor (`SurveyorSubmissionsView.tsx`, `ModelIngestionModal.tsx`, `ParcelMapPicker.tsx`):** Picks parcel coordinates on Leaflet/CARTO or pastes Google Maps/DMS links, uploads 2D blueprints / `.glb` / LiDAR point clouds, and registers buildings into the pipeline.
3. **Town Planner / ULB (`PlannerQueueView.tsx`):** Audits FAR, height limits, setbacks, and executes 3D sub-surface utility clash detection before clearance; hands off buildings directly to the GIS Map Explorer.
4. **Sub-Registrar Office / SRO (`SROQueueView.tsx`, `PropertyRecordsView.tsx`):** Verifies owner identity, deed references, and stamp duty on volumetric strata units, then seals registration records.
5. **Citizen & Emergency / Tactical (`PropertyDetailsView.tsx`, `CombinedDemoView.tsx`, `GeoCadastreApp.tsx`, `TacticalBuildingOverlay.tsx`):** Searches parcels by coordinates or 3D ULPIN, inspects 3D floors/units in WebGL, and verifies ownership titles.

---

## 9. Reproducibility, Local Setup & Cloud Deployment

### 9.1 Local Execution (`Node >= 18`)
```powershell
# 1. Install dependencies
npm install

# 2. Configure environment (.env from .env.example)
#    Optional keys: GEMINI_API_KEY, CARTO_API_TOKEN, CARTO_API_BASE_URL, VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY

# 3a. Development mode (Vite HMR + Express API on http://localhost:3000)
npm run dev

# 3b. Production build & run (builds dist/ + dist/server.cjs)
npm run build
npm start

# 4. Static typecheck
npm run lint
```

### 9.2 Cloud Blueprint (`render.yaml`)
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start` (`node dist/server.cjs`, default port `10000` in Render / `3000` locally)
- **Health Probe:** `GET /api/health` (also `/health`, `/healthz`)

---

## 10. Current Scope, Limitations & Roadmap

- **Prototype vs. Production Persistence:** By default, local execution uses `database/cadastre_database.json` and `database/3d_files/` with optional Supabase PostGIS connectivity; production deployment scales directly onto PostgreSQL + PostGIS (`database/supabaseSchema.sql`) and Supabase Storage buckets.
- **Python Spatial Microservices:** `backend/python/` provides standalone stdlib geometry/ULPIN/XYZ utilities; production scaling can expose these over an internal FastAPI worker for heavy ASPRS `.las`/`.laz` meshes (`trimesh`, `laspy`, `shapely`).
- **Statutory Registry Integration:** Designed to plug into state **BhuNaksha** cadastral parcel WMS/WFS feeds and **IGRS** registration APIs using the standardized 3D ULPIN key and ISO 19152 LADM schema.
