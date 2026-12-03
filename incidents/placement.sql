-- The active local policy index is separate from the generic Chroma collection.
CREATE TABLE IF NOT EXISTS incident_ops.policy_generation (
    id text PRIMARY KEY, installed_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    encoder text NOT NULL, clause_count int NOT NULL CHECK(clause_count>0)
);
CREATE TABLE IF NOT EXISTS incident_ops.policy_clause (
    generation text REFERENCES incident_ops.policy_generation, plan_code text, edition text,
    clause text, topic text NOT NULL, jurisdiction text NOT NULL, hazard text NOT NULL,
    exercise boolean NOT NULL, valid_from date NOT NULL, valid_to date NOT NULL,
    title text NOT NULL, issuer text NOT NULL, quote text NOT NULL, source text NOT NULL,
    line_no int NOT NULL, sha256 text NOT NULL, rule jsonb NOT NULL, embedding real[] NOT NULL,
    PRIMARY KEY(generation,plan_code,edition,clause), CHECK(valid_from<valid_to)
);
CREATE INDEX IF NOT EXISTS policy_scope ON incident_ops.policy_clause
    (generation,jurisdiction,hazard,exercise,topic,valid_from);
CREATE TABLE IF NOT EXISTS incident_ops.policy_active (
    catalog text PRIMARY KEY, generation text NOT NULL REFERENCES incident_ops.policy_generation
);
CREATE TABLE IF NOT EXISTS incident_ops.directive_authority_binding (
    incident_id uuid PRIMARY KEY REFERENCES incident_ops.incident,
    catalog text NOT NULL REFERENCES incident_ops.policy_active(catalog),
    generation text NOT NULL, plan_code text NOT NULL, edition text NOT NULL, clause text NOT NULL,
    bound_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    FOREIGN KEY(generation,plan_code,edition,clause)
        REFERENCES incident_ops.policy_clause(generation,plan_code,edition,clause)
);
CREATE TABLE IF NOT EXISTS incident_ops.placement_input (
    incident_id uuid REFERENCES incident_ops.incident, revision integer CHECK(revision>0),
    payload jsonb NOT NULL, recorded_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    PRIMARY KEY(incident_id,revision)
);
CREATE TABLE IF NOT EXISTS incident_ops.placement_plan (
    id uuid PRIMARY KEY, incident_id uuid NOT NULL, revision integer NOT NULL, cohort text NOT NULL,
    area text NOT NULL, as_of timestamptz NOT NULL, created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    result jsonb NOT NULL, reserved boolean NOT NULL, current_hold boolean NOT NULL,
    FOREIGN KEY(incident_id,revision) REFERENCES incident_ops.placement_input,
    CHECK(NOT current_hold OR reserved)
);
CREATE UNIQUE INDEX IF NOT EXISTS one_cohort_hold ON incident_ops.placement_plan
    (incident_id,area,cohort) WHERE current_hold;
