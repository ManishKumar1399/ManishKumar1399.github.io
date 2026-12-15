---
title: "CycleMate"
summary: "A real-time GPS route-tracking web app for cycling, built as a personal project."
stack: ["React", "Spring Boot", "PostgreSQL", "JWT", "Kafka", "Debezium", "Docker", "AWS", "Go"]
sourceStatus: "public"
order: 3
---

## Overview

CycleMate is a real-time GPS route-tracking web application for cycling, built as a personal project to explore streaming location data and secure API design end to end.

## Problem / purpose

Tracking a moving rider's location in close to real time and making that stream available to a web client requires handling a continuous flow of location events, not a simple request/response API.

## Engineering challenges

- Streaming ride events through the backend and out to clients in close to real time.
- Securing the API surface so that only authenticated riders can read or write their own ride data.

## Technology stack

React on the frontend, Spring Boot and PostgreSQL on the backend, JWT for API authentication, Kafka for streaming ride events, Docker and AWS (EC2, RDS) for deployment with horizontal scaling. Debezium is part of the stack; its specific role in this project is not yet documented in enough detail to describe accurately here.

## Architecture and design, where supported

Ride events are streamed through Kafka, with the backend built on Spring Boot and PostgreSQL. REST APIs are secured with JWT-based authentication. The application is deployed on AWS using Docker containers across EC2 and RDS, configured for horizontal scaling. A lightweight variant of the GPS tracking service was also built using Go REST APIs, as a backend experiment alongside the main Spring Boot service.

## Manish's contribution

Manish built the real-time GPS tracking system, including the Kafka-based ride-event streaming, the JWT-secured REST APIs, and the AWS deployment with horizontal scaling, and separately extended the backend with a lightweight Go REST API variant of the tracking service.

## Engineering decisions and trade-offs

- Kafka was chosen to handle the continuous stream of ride events rather than a simple polling API.
- As a personal project, specific performance figures for this system (latency, uptime, concurrent-user capacity) have not been independently measured, and are not published here. An earlier draft of this project's description included an estimated active-user capacity figure that was not based on any measurement; that estimate has been deliberately excluded from this write-up.

## Outcome and evidence

Qualitative only: the system streams ride events through Kafka, authenticates API access with JWT, and runs on a horizontally-scaled AWS deployment, as described above. No latency, uptime, or user-capacity numbers are published here pending verification.

**Source code:** [github.com/ManishKumar1399/cyclemate](https://github.com/ManishKumar1399/cyclemate) (backend), with a companion frontend repository at [github.com/ManishKumar1399/cyclemate-ui](https://github.com/ManishKumar1399/cyclemate-ui).
