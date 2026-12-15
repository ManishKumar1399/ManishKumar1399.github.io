---
title: "Job Explorer"
summary: "A local-first job discovery and resume-matching tool, built as a personal engineering project."
stack: ["Python 3.12 (standard library)", "SQLite", "Streamlit"]
sourceStatus: "pending-review"
order: 1
---

## Overview

Job Explorer is a local-first tool that discovers job postings, stores them in a SQLite database, and compares them against a person's own resume and skills. It is a personal project, not a professional production system.

## Problem / purpose

Searching for a job at scale involves a lot of repetitive, error-prone bookkeeping: tracking which postings have been seen, which have been applied to, and how well a resume actually matches a given posting's stated requirements. Job Explorer was built to handle that bookkeeping deterministically, with every match decision traceable to a stated reason rather than a hidden heuristic.

## Engineering challenges

- Keeping job discovery, normalization, matching, and a person's private career data cleanly separated, so that a job catalog shared across people never mixes with any one person's private profile, resume, or application history.
- Designing a scoring approach where every component of a match score is explainable, and where missing information is treated as *unknown*, never silently guessed.
- Building a resume-evidence system that only credits a skill when the resume text actually supports it, rather than scoring on keyword presence alone.

## Technology stack

Standard-library Python 3.12 (no external runtime dependencies for the core engine — `sqlite3`, `tomllib`, `unittest`), a SQLite database as the one shared data store, and an optional local Streamlit UI for browsing results.

## Architecture and design, where supported

The system is organized into separate areas with a single owner each: job discovery and normalization (turning raw postings into a consistent structure), a matching and scoring engine (comparing a resume's evidenced skills against a posting's stated requirements), a storage layer (SQLite, one connection, migration-based schema changes), and an optional read-only Streamlit UI layered on top. Discovery and storage are kept strictly apart from a person's private data, which lives outside the shared database entirely.

## Manish's contribution

Manish designed the overall structure and the architecture decisions described above — the job ingestion and search workflow, how job sources are processed and normalized, the matching/search logic, the resume-workflow concept, and the project's privacy rules and testing strategy — and reviewed the resulting implementation and system behaviour throughout.

**AI co-authorship disclosure:** Job Explorer's code was implemented with Claude Code (an AI coding assistant) as a co-author on every commit. Manish's role was architectural and design ownership and review, not hand-writing every line of implementation himself. This project should be read as evidence of system design thinking and an AI-assisted engineering workflow — not as a claim of professional, independently hand-written production Python.

## Engineering decisions and trade-offs

- Standard-library-only was a deliberate constraint, to keep the tool simple to run and audit, at the cost of not using more feature-rich third-party libraries.
- The project enforces strict rules against inventing data: any value a source doesn't state stays unknown rather than being guessed — a design choice that costs convenience but keeps every result trustworthy.
- As a local, personal tool it has not been operated at any meaningful production scale, and this write-up makes no claim that it has.

## Outcome and evidence

Qualitative only: the project runs end-to-end as a local tool (discovery, storage, matching, and an optional UI) and encodes deterministic, explainable matching rules as designed. No throughput, accuracy, or scale figures are published here, because none have been independently measured yet.

**Source code:** currently kept in a private repository while a pre-publication review is pending; not linked here.
