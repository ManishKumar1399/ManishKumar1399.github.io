---
title: "CycleMate"
summary: "A route-planning and ride-logging web app for cycling, built as a personal project."
stack: ["React", "Spring Boot", "PostgreSQL", "JWT", "Spring Security"]
sourceStatus: "public"
order: 3
---

## Overview

CycleMate is a route-planning and ride-logging web application for cycling, built as a personal project to practice
secure, per-user API design end to end: planning routes, logging completed rides against them, and browsing nearby
points of interest, behind JWT-based authentication.

## Problem / purpose

Planning a cycling route, recording the rides completed against it, and keeping that data private to the rider who
created it is a small but genuine end-to-end problem: authentication, per-user data scoping, and a simple relational
data model for routes/rides/points of interest all have to work together correctly.

## Engineering challenges

- Enforcing that a rider can only read or write their own routes and ride history, with no way to request another
  user's data by passing a different id.
- Modeling a route (start/end location, distance, elevation gain, a stored map path) and its related ride-history and
  point-of-interest data cleanly across a relational schema.

## Technology stack

React (Create React App) on the frontend, Spring Boot and PostgreSQL (via JPA) on the backend, with Spring Security
and JWT (the `jjwt` library) for stateless API authentication.

## Architecture and design, where supported

The backend is a stateless, JWT-secured Spring Boot REST API over PostgreSQL: a `JwtAuthFilter` validates each
request's bearer token and populates the security context per-request (no server-side session), and each endpoint
scopes its query to the authenticated caller rather than accepting a client-supplied user id. Separate controllers
cover routes, ride history, points of interest, and user/admin accounts. The React frontend consumes this API for
route creation and map display, ride logging, and POI browsing.

**Correction, 2026-12-16:** an earlier version of this write-up described CycleMate as a real-time, Kafka-streamed
GPS tracking system with a Docker/AWS horizontally-scaled deployment and a separate Go-language service variant.
Direct inspection of the public source repositories (`cyclemate`, `cyclemate-ui`) found no Kafka, Debezium, Docker
configuration, WebSocket/streaming code, or Go repository anywhere — the real, verified system is the stateless
JWT + REST + JPA/PostgreSQL application described above. This write-up has been corrected to match what the public
repositories actually show, the same way an earlier unmeasured user-count estimate was removed below rather than
left in softened language.

## Manish's contribution

Manish built the backend's JWT-secured REST API (route, ride-history, POI, and user/admin endpoints over JPA and
PostgreSQL) and the React frontend that consumes it. Both repositories are confirmed solo-authored (a single
contributor on GitHub for each).

## Engineering decisions and trade-offs

- Authentication is derived fresh from the JWT on every request (a stateless session policy) rather than a
  server-side session, which is the standard reason to choose token-based auth when more than one backend instance
  might need to answer a request.
- As a personal project, specific performance figures for this system (latency, uptime, concurrent-user capacity)
  have not been independently measured, and are not published here. An earlier draft of this project's description
  included an estimated active-user capacity figure that was not based on any measurement; that estimate has been
  deliberately excluded from this write-up.

## Outcome and evidence

Qualitative only: the system authenticates API access with a stateless JWT filter and persists routes, ride history,
and points of interest through JPA/PostgreSQL, as described above. No latency, uptime, or user-capacity numbers are
published here pending verification.

**Source code:** [github.com/ManishKumar1399/cyclemate](https://github.com/ManishKumar1399/cyclemate) (backend), with a companion frontend repository at [github.com/ManishKumar1399/cyclemate-ui](https://github.com/ManishKumar1399/cyclemate-ui).
