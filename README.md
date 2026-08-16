# Skillpath — Framer Junior Developer Assignment

A responsive learning-platform landing page built in **Framer** with a React Code Component for fetching and displaying live course data.

## Live Demo

**Framer:**
https://empathic-onboarding-729595.framer.app/skillpath

## What I Built

The page includes:

* Hero section with CTA
* Live courses section powered by the provided SyncSphere API
* Responsive course grid
* Footer with navigation links


## Live API Integration

The component uses the two provided GET endpoints:

* `https://syncsphere-hiv6.onrender.com/assignment/course-data`
* `https://syncsphere-hiv6.onrender.com/assignment/country-code`

Course data is fetched dynamically and is never hardcoded.

The country response determines which price is displayed:

* `IN` → `pricePaise / 100` → INR
* `US` → `priceUsdCents / 100` → USD


## Error & State Handling

The API is intentionally unreliable, so the component handles:

* Initial loading with skeleton cards
* Course API errors
* Empty course results
* Retry after course failures
* Independent country API failures
* Country loading state
* Unavailable pricing when the country request fails

If the course request succeeds but the country request fails, the courses remain visible instead of treating the entire section as failed.

## Course Cards

Each course displays:

* Course name
* Description limited to two lines
* Main category
* Localized price
* Refundable badge when applicable

The number of cards is completely dynamic and is based on the API response.

## Responsive Design

The course grid adapts to the component width:

* **Desktop:** 3 columns
* **Tablet:** 2 columns
* **Mobile:** 1 column

The layout does not assume a fixed number of courses.

## Framer Property Controls

The Code Component exposes two designer-friendly controls:

* **Title** — changes the courses section heading
* **Radius** — changes the course card corner radius

These allow visual changes directly from Framer without modifying the code.

## AI Usage

I used **ChatGPT and Framer AI** during development.

AI helped with the initial implementation and development guidance. I reviewed and modified the implementation to meet the assignment requirements, particularly the API integration, currency conversion, independent error handling, retry behavior, responsive layout.

## Project Structure

```text
skillpath-framer-assignment/
└── LiveCourses.tsx
```

`LiveCourses.tsx` contains the React Code Component used for the live courses section in Framer.
