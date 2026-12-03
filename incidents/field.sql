CREATE TABLE IF NOT EXISTS incident_ops.transfer_manifest (
    plan_id uuid PRIMARY KEY REFERENCES incident_ops.placement_plan,
    incident_id uuid NOT NULL, order_id uuid NOT NULL,
    FOREIGN KEY(incident_id,order_id) REFERENCES incident_ops.work_order(incident_id,id),
    UNIQUE(plan_id,incident_id)
);
CREATE TABLE IF NOT EXISTS incident_ops.transfer_member (
    plan_id uuid NOT NULL, incident_id uuid NOT NULL, person text NOT NULL,
    site text, team text,
    PRIMARY KEY(plan_id,person),
    FOREIGN KEY(plan_id,incident_id) REFERENCES incident_ops.transfer_manifest(plan_id,incident_id),
    FOREIGN KEY(incident_id,team) REFERENCES incident_ops.dispatch_actor,
    CHECK((site IS NULL)=(team IS NULL))
);
CREATE TABLE IF NOT EXISTS incident_ops.field_receipt (
    id uuid PRIMARY KEY, plan_id uuid NOT NULL, person text NOT NULL,
    team text NOT NULL, site text NOT NULL, device uuid NOT NULL, order_id uuid NOT NULL,
    version integer NOT NULL, observed_at timestamptz NOT NULL,
    received_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    FOREIGN KEY(plan_id,person) REFERENCES incident_ops.transfer_member(plan_id,person),
    FOREIGN KEY(order_id,version,team) REFERENCES incident_ops.delivery
);
CREATE INDEX IF NOT EXISTS field_receipt_person ON incident_ops.field_receipt(plan_id,person);
CREATE TABLE IF NOT EXISTS incident_ops.arrival_source (
    id uuid PRIMARY KEY, incident_id uuid NOT NULL REFERENCES incident_ops.incident,
    department text NOT NULL, site text NOT NULL, token_hash text NOT NULL UNIQUE,
    UNIQUE(incident_id,department,site)
);
CREATE TABLE IF NOT EXISTS incident_ops.arrival_record (
    source_id uuid REFERENCES incident_ops.arrival_source, external_id text NOT NULL,
    person text NOT NULL, arrived_at timestamptz NOT NULL,
    imported_at timestamptz NOT NULL DEFAULT clock_timestamp(), first_file_sha256 text NOT NULL,
    PRIMARY KEY(source_id,external_id)
);
CREATE INDEX IF NOT EXISTS arrival_record_person ON incident_ops.arrival_record(source_id,person);
