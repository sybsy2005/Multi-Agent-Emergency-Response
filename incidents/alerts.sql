CREATE TABLE IF NOT EXISTS incident_ops.road_watch (
    order_id uuid REFERENCES incident_ops.work_order ON DELETE CASCADE,
    incident_id uuid NOT NULL, area text NOT NULL, road text NOT NULL,
    mission text NOT NULL CHECK (mission IN ('evacuation','medical','logistics','access')),
    PRIMARY KEY(order_id,area,road),
    FOREIGN KEY(incident_id,order_id) REFERENCES incident_ops.work_order(incident_id,id) ON DELETE CASCADE,
    FOREIGN KEY(incident_id,area) REFERENCES incident_ops.area
);
CREATE INDEX IF NOT EXISTS watch_by_road ON incident_ops.road_watch(incident_id,area,road);
CREATE TABLE IF NOT EXISTS incident_ops.urgent (
    id uuid PRIMARY KEY, order_id uuid NOT NULL, incident_id uuid NOT NULL,
    area text NOT NULL, road text NOT NULL, mission text NOT NULL, fact_version integer NOT NULL,
    report_seq integer NOT NULL, fact jsonb NOT NULL, active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    UNIQUE(order_id,area,road,fact_version),
    FOREIGN KEY(order_id,area,road) REFERENCES incident_ops.road_watch ON DELETE CASCADE,
    FOREIGN KEY(incident_id,report_seq) REFERENCES incident_ops.report
);
CREATE TABLE IF NOT EXISTS incident_ops.urgent_receipt (
    alert_id uuid REFERENCES incident_ops.urgent ON DELETE CASCADE, team text NOT NULL,
    offered_at timestamptz, ack_at timestamptz,
    PRIMARY KEY(alert_id,team), CHECK(ack_at IS NULL OR offered_at IS NOT NULL)
);
CREATE TABLE IF NOT EXISTS incident_ops.review_job (
    alert_id uuid REFERENCES incident_ops.urgent ON DELETE CASCADE, directive_version integer NOT NULL,
    agent text NOT NULL, priority integer NOT NULL, reason text NOT NULL,
    status text NOT NULL DEFAULT 'queued' CHECK(status IN
       ('queued','running','done','timeout','failed','stale')),
    attempt uuid, lease_until timestamptz, result text, started_at timestamptz, finished_at timestamptz,
    PRIMARY KEY(alert_id,directive_version,agent)
);
