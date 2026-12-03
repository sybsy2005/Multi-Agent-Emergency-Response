CREATE TABLE IF NOT EXISTS incident_ops.dispatch_actor (
    incident_id uuid REFERENCES incident_ops.incident(id),
    name text NOT NULL,
    role text NOT NULL CHECK (role IN ('commander','team')),
    token_hash text UNIQUE NOT NULL,
    PRIMARY KEY (incident_id,name)
);
CREATE TABLE IF NOT EXISTS incident_ops.vehicle (
    pool text NOT NULL, code text NOT NULL,
    PRIMARY KEY(pool,code)
);
CREATE TABLE IF NOT EXISTS incident_ops.work_order (
    id uuid PRIMARY KEY,
    incident_id uuid NOT NULL REFERENCES incident_ops.incident(id),
    vehicle_pool text NOT NULL, vehicle_code text NOT NULL,
    FOREIGN KEY(vehicle_pool,vehicle_code) REFERENCES incident_ops.vehicle,
    UNIQUE(incident_id,id)
);
CREATE TABLE IF NOT EXISTS incident_ops.recipient (
    incident_id uuid NOT NULL, order_id uuid NOT NULL, team text NOT NULL,
    PRIMARY KEY(order_id,team),
    FOREIGN KEY(incident_id,order_id) REFERENCES incident_ops.work_order(incident_id,id),
    FOREIGN KEY(incident_id,team) REFERENCES incident_ops.dispatch_actor
);
CREATE TABLE IF NOT EXISTS incident_ops.directive (
    incident_id uuid NOT NULL, order_id uuid NOT NULL, version integer NOT NULL CHECK (version>0),
    action text NOT NULL CHECK (action IN ('issue','change','cancel')),
    body text NOT NULL, reason text NOT NULL, evidence_seq integer, commander text NOT NULL,
    request_id uuid NOT NULL, issued_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    PRIMARY KEY(order_id,version), UNIQUE(order_id,request_id),
    FOREIGN KEY(incident_id,order_id) REFERENCES incident_ops.work_order(incident_id,id),
    FOREIGN KEY(incident_id,evidence_seq) REFERENCES incident_ops.report(incident_id,seq),
    FOREIGN KEY(incident_id,commander) REFERENCES incident_ops.dispatch_actor
);
-- One transactional outbox row per version and recipient. A local team polls it on reconnect.
CREATE TABLE IF NOT EXISTS incident_ops.delivery (
    order_id uuid NOT NULL, version integer NOT NULL, team text NOT NULL,
    offered_at timestamptz, ack_at timestamptz,
    PRIMARY KEY(order_id,version,team),
    FOREIGN KEY(order_id,version) REFERENCES incident_ops.directive,
    FOREIGN KEY(order_id,team) REFERENCES incident_ops.recipient,
    CHECK (ack_at IS NULL OR offered_at IS NOT NULL)
);
CREATE TABLE IF NOT EXISTS incident_ops.vehicle_request (
    request_id uuid PRIMARY KEY, order_id uuid NOT NULL, version integer NOT NULL, team text NOT NULL,
    pool text NOT NULL, code text NOT NULL, granted boolean NOT NULL,
    reason text NOT NULL, requested_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    released_at timestamptz, released_by text, release_note text,
    FOREIGN KEY(order_id,version,team) REFERENCES incident_ops.delivery,
    FOREIGN KEY(pool,code) REFERENCES incident_ops.vehicle,
    CHECK (released_at IS NULL OR (granted AND released_by IS NOT NULL AND release_note IS NOT NULL))
);
CREATE UNIQUE INDEX IF NOT EXISTS one_active_vehicle_reservation
    ON incident_ops.vehicle_request(pool,code) WHERE granted AND released_at IS NULL;
