# Real Estate MM - Project Requirements

## 1. Project Overview

Real Estate MM is a map-based real estate service application for recording, viewing, editing, and deleting property listings in Myanmar. The application is built as a Next.js client-side web app with an interactive Leaflet map, Google map tile layers, polygon drawing tools, and Supabase database storage.

The core purpose of the system is to help real estate staff capture property location, land area, transaction details, seller information, buyer/shareholder information, and payment terms from a map-first workflow.

## 2. Goals

- Provide a full-screen interactive map for locating real estate properties.
- Allow users to search Myanmar locations and center the map on search results.
- Allow users to draw property boundaries on the map.
- Automatically calculate approximate land area in square feet from drawn polygons.
- Store property listings in Supabase.
- Show saved listings in a sidebar and as map markers.
- Support editing and deleting saved listings.
- Store buyer/shareholder ownership percentages for each property.
- Validate that buyer/shareholder ownership totals exactly 100%.
- Support cash-down and installment payment workflows.

## 3. Target Users

- Real estate agents who need to record properties from a map.
- Property service office staff who manage buyer, seller, and ownership details.
- Business owners or admins who need a simple database-backed listing tool.

## 4. Technology Requirements

- Framework: Next.js 16 App Router.
- Language: TypeScript.
- UI: React 19 with Tailwind CSS utility classes.
- Map library: Leaflet through React Leaflet.
- Drawing tools: Leaflet Geoman.
- Database/API: Supabase JavaScript client.
- External geocoding: OpenStreetMap Nominatim.
- Map tiles: Google satellite/hybrid and street map tile URLs.
- Environment variables:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 5. Main Application Screens

### 5.1 Full-Screen Map Screen

The home page shall display the map as the main application experience. The map shall not require server-side rendering because Leaflet depends on browser APIs.

Required behavior:

- Load the map dynamically on the client.
- Show a loading screen while the map component is loading.
- Default the map center to Yangon, Myanmar.
- Allow zooming and panning.
- Support satellite/hybrid view and street view layer switching.
- Display saved properties as markers.
- Open a property popup when a marker is selected.

### 5.2 Saved Listings Sidebar

The application shall provide a left sidebar showing all saved listings.

Required behavior:

- Show total number of saved listings.
- List each saved property with:
  - Property ID
  - Price in lakhs
  - Description preview
  - Transaction type
- Allow refreshing saved listings from Supabase.
- Allow collapsing and expanding the sidebar.
- Center the map on a listing when selected.
- Allow deleting a listing after user confirmation.

### 5.3 Search Bar

The application shall provide a location search input.

Required behavior:

- Accept a location query from the user.
- Search by appending `Myanmar` to the query.
- Use Nominatim search results to get latitude and longitude.
- Center the map on the first matching result.
- Preserve searched location in the URL using `lat`, `lng`, and `q` query parameters.
- Restore map center and search text from URL after browser refresh.

## 6. Property Creation Workflow

### 6.1 Draw Boundary

The user shall create a new property by drawing a polygon on the map.

Required behavior:

- Enable polygon drawing tools through Leaflet Geoman.
- Allow polygon removal mode.
- When a polygon is created, calculate:
  - Center latitude
  - Center longitude
  - Area in square feet
- Show a submission summary before collecting listing details.

### 6.2 Submission Summary

After drawing a property boundary, the system shall display a summary modal.

Required fields:

- Property ID, using `RE-NEW` before an ID is generated.
- GPS latitude and longitude.
- Calculated area in square feet.

Required actions:

- Cancel and return to map.
- Continue to price and description entry.
- Generate a property ID in the format `RE-{random number}` when needed.

### 6.3 Price and Transaction Entry

The system shall collect basic property listing information.

Required fields:

- Price in lakhs.
- Description.
- Transaction type:
  - `SELL`
  - `BUY`

Required behavior:

- Continue to buyer and seller details after selecting transaction type.

### 6.4 Buyer, Seller, Shareholder, and Payment Details

The system shall collect detailed people and payment information before saving.

Seller fields:

- Full name.
- NRC number.
- Phone number.
- Full address.

Buyer/shareholder fields:

- Full name.
- NRC number.
- Phone number.
- Ownership share percentage.

Buyer/shareholder behavior:

- Start with one buyer/shareholder at 100%.
- Allow adding more shareholders.
- Recalculate total ownership share after changes.
- Require total ownership share to equal exactly 100%.

Payment fields:

- Payment type:
  - Cash down
  - Installment schedule
- For installment schedule:
  - Payment date.
  - Payment amount in lakhs.
  - Ability to add multiple payment milestones.

Payment validation:

- Cash-down payments are valid without installment milestones.
- Installment payments are valid only when scheduled installment total equals the property price.
- Show remaining balance when installment total is below price.
- Show an error when installment total exceeds price.

Save button requirements:

- Disable save/update when validation fails.
- Enable save/update only when:
  - Seller name exists.
  - Seller phone exists.
  - Buyer/shareholder total equals 100%.
  - Payment validation passes.

## 7. Property Editing Workflow

The user shall be able to edit an existing listing from a map marker popup.

Required behavior:

- Load selected property details into the form.
- Load linked shareholder records from Supabase.
- Set the map center to the selected property.
- Allow the user to update listing, seller, and buyer/shareholder details.
- Use the same validation rules as new listing creation.
- Save updates using Supabase upsert on `property_id`.

## 8. Property Deletion Workflow

The user shall be able to delete a listing from the saved listings sidebar.

Required behavior:

- Ask for browser confirmation before delete.
- Delete linked shareholder records first.
- Delete the main property record after shareholder delete.
- Refresh saved listings after successful delete.
- Show database error messages if deletion fails.

## 9. Database Requirements

The project currently expects two Supabase tables.

### 9.1 `properties` Table

Required columns inferred from the application:

- `id`: unique internal row identifier.
- `property_id`: unique business identifier, used for upsert conflict handling.
- `price`: numeric price in lakhs.
- `description`: text description.
- `area_sqft`: property area in square feet.
- `gps_lat`: latitude as stored value.
- `gps_lng`: longitude as stored value.
- `transaction_type`: transaction type such as `SELL` or `BUY`.
- `seller_name`: seller full name.
- `seller_nrc`: seller NRC number.
- `seller_phone`: seller phone number.
- `seller_address`: seller full address.

Constraints:

- `property_id` should be unique.
- `price` should be numeric.
- `gps_lat` and `gps_lng` should be valid coordinates.

### 9.2 `shareholders` Table

Required columns inferred from the application:

- `id`: unique internal row identifier.
- `property_ref`: reference to `properties.property_id`.
- `name`: buyer/shareholder full name.
- `nrc`: buyer/shareholder NRC number.
- `phone`: buyer/shareholder phone number.
- `address`: buyer/shareholder address.
- `share_percent`: ownership percentage.

Constraints:

- `property_ref` should link to an existing property.
- `share_percent` should be numeric.
- Application validation requires total `share_percent` per property to equal 100%.

## 10. External Integration Requirements

### 10.1 Supabase

- The application shall create a Supabase client using public environment variables.
- The application shall read, upsert, insert, and delete records from Supabase.
- Supabase Row Level Security policies must allow the intended public or authenticated operations.

### 10.2 Nominatim

- The application shall use Nominatim for location search.
- Search requests shall limit results to one result.
- Search results shall be scoped toward Myanmar by appending `Myanmar` to the search query.

### 10.3 Map Tiles

- The application currently uses Google map tile URLs for satellite/hybrid and street layers.
- Production use should confirm licensing, attribution, and usage limits before public deployment.

## 11. Non-Functional Requirements

### 11.1 Performance

- The map component shall be client-only to prevent SSR errors.
- Saved listings shall load when the map component mounts.
- Sidebar interactions should not reload the full page.

### 11.2 Usability

- The main app should fit in a single full-screen workspace.
- Map, sidebar, search, modals, and popups should be usable without navigation to separate pages.
- Success feedback should appear after saving or updating records.
- Form controls should clearly show validation problems for ownership and payment schedule totals.

### 11.3 Reliability

- Database errors should be shown or logged.
- Delete actions should require confirmation.
- Edit mode should prefill existing known data.
- The map should recover the last searched location from URL parameters after refresh.

### 11.4 Security

- Supabase keys shall be stored in environment variables.
- Service-role keys must not be exposed in the browser.
- Public anon access should be controlled through Supabase RLS policies.
- Sensitive personal data such as NRC, phone number, and address should be protected by appropriate database policies.

## 12. Current Limitations and Future Requirements

The current implementation includes some unfinished or implied functionality. The following should be considered for the next version:

- Persist payment type and installment schedule to Supabase.
- Add a dedicated `payment_installments` table if installment history must be stored.
- Add address field persistence for buyers/shareholders if required in the UI.
- Add remove buttons for individual buyers/shareholders and installment milestones.
- Add stronger validation for required buyer names and phone numbers.
- Replace random property ID generation with a collision-safe sequence or server-side ID generator.
- Add authentication and user roles for admins, staff, and read-only users.
- Add loading and empty states for saved listings.
- Add search error feedback when no location is found.
- Add mobile-responsive layouts for sidebar and modals.
- Add tests for area calculation, form validation, Supabase save/update/delete behavior, and URL search state restoration.
- Update page metadata from the default Create Next App title and description.
- Clean old commented-out code from the map component once the workflow is finalized.

## 13. Acceptance Criteria

- The app opens to a full-screen interactive map.
- The user can search for a Myanmar location and the map moves to it.
- The searched location persists after refresh through URL parameters.
- The user can draw a polygon and see GPS and area summary.
- The user can enter price, description, and transaction type.
- The user can enter seller and buyer/shareholder details.
- The user cannot save unless shareholder total equals 100%.
- The user cannot save installment payments unless the installment total equals the property price.
- The user can save a listing to Supabase.
- Saved listings appear in the sidebar and on the map.
- The user can click a sidebar listing to center the map.
- The user can edit a listing from its map popup.
- The user can delete a listing from the sidebar after confirmation.

## 14. Development Commands

- Install dependencies: `npm install`
- Run development server: `npm run dev`
- Build production app: `npm run build`
- Run linting: `npm run lint`

