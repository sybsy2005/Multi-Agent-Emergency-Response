CREATE SCHEMA IF NOT EXISTS incident_ops;
CREATE TABLE IF NOT EXISTS incident_ops.incident (
    id uuid PRIMARY KEY,
    title text NOT NULL,
    hazard text NOT NULL,
    exercise boolean NOT NULL,
    created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE TABLE IF NOT EXISTS incident_ops.area (
    incident_id uuid NOT NULL REFERENCES incident_ops.incident(id),
    name text NOT NULL,
    PRIMARY KEY (incident_id, name)
);
CREATE TABLE IF NOT EXISTS incident_ops.report (
    incident_id uuid NOT NULL,
    seq integer NOT NULL CHECK (seq > 0),
    area text NOT NULL,
    subject text NOT NULL,
    fact_type text NOT NULL CHECK (fact_type IN ('road','headcount')),
    kind text NOT NULL CHECK (kind IN ('report','verify','correct')),
    value text NOT NULL,
    message text NOT NULL,
    source text NOT NULL,
    external_id text NOT NULL,
    observed_at timestamptz NOT NULL,
    received_at timestamptz NOT NULL,
    verifier text,
    target integer,
    position geometry(Point,4326),
    PRIMARY KEY (incident_id,seq),
    UNIQUE (incident_id,source,external_id),
    FOREIGN KEY (incident_id,area) REFERENCES incident_ops.area(incident_id,name),
    FOREIGN KEY (incident_id,target) REFERENCES incident_ops.report(incident_id,seq),
    CHECK (observed_at <= received_at),
    CHECK (target IS NULL OR target < seq),
    CHECK ((kind='report' AND verifier IS NULL AND target IS NULL) OR
           (kind<>'report' AND verifier IS NOT NULL AND target IS NOT NULL)),
    CHECK ((fact_type='road' AND value IN ('closed','open','unknown')) OR
           (fact_type='headcount' AND value ~ '^(0|[1-9][0-9]*)$'))
);
CREATE INDEX IF NOT EXISTS report_position_gist ON incident_ops.report USING gist(position);
CREATE TABLE IF NOT EXISTS incident_ops.shift_change (
    id uuid PRIMARY KEY, incident_id uuid NOT NULL REFERENCES incident_ops.incident,
    outgoing text NOT NULL, incoming text NOT NULL, offered_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    accepted_at timestamptz, CHECK(outgoing<>incoming)
);
CREATE UNIQUE INDEX IF NOT EXISTS one_pending_shift ON incident_ops.shift_change(incident_id) WHERE accepted_at IS NULL;
