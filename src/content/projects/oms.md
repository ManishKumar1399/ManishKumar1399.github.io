---
title: "Order Management System (OMS)"
summary: "A personal project exploring a distributed, transaction-consistent order management platform."
stack: ["Java", "Spring Boot", "PostgreSQL", "Kafka", "Debezium", "Elasticsearch", "Docker", "AWS"]
sourceStatus: "unconfirmed"
order: 2
---

## Overview

A personal project building an order management system designed around transactional consistency and a clean separation between read and write workloads — the kind of problem common to fintech-style transaction processing.

## Problem / purpose

Order-processing systems need to stay consistent under concurrent updates while still serving fast reads for things like order status and history. Coupling the two directly tends to make a system harder to scale and harder to reason about as load grows.

## Engineering challenges

- Keeping write-side consistency (ACID guarantees for order state changes) while letting the read side scale and evolve independently.
- Propagating changes from the write side to downstream consumers (search, audit, refunds) without tightly coupling those consumers to the write path.

## Technology stack

Java and Spring Boot for the service layer, PostgreSQL as the system of record, Kafka and Debezium for change-data-capture and event streaming, Elasticsearch for search, Docker and AWS for packaging and deployment.

## Architecture and design, where supported

The system follows a CQRS (Command Query Responsibility Segregation) pattern combined with change-data-capture: Debezium captures changes from PostgreSQL and publishes them through Kafka, which decouples the read path from the write path instead of having reads and writes contend on the same tables directly. A separate event-driven workflow — built on Kafka topics carrying JSON payloads — handles refunds, audits, and other downstream processing triggered by order events, rather than handling those concerns synchronously inside the main write path.

## Manish's contribution

Manish designed the system's consistency model and CQRS/CDC approach, and implemented the Kafka/Debezium-based decoupling and the event-driven refunds/audit workflow.

## Engineering decisions and trade-offs

- CQRS + CDC was chosen specifically to decouple read and write workloads rather than scale a single coupled data path — the trade-off is additional moving parts (Kafka, Debezium) in exchange for that separation.
- As a personal project, it has not been load-tested or operated under real production traffic, and this write-up does not claim a measured throughput, transaction volume, or scalability figure, because none has been independently verified yet.

## Outcome and evidence

Qualitative only: the system implements the CQRS + CDC architecture and the event-driven refunds/audit workflow as designed. No request-rate, transaction-volume, or scalability percentage is published here pending verification.

**Source code:** a public repository matching this project's name exists on Manish's GitHub profile; it is not linked here yet, pending confirmation that it corresponds to this exact project.
