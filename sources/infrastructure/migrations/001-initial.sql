CREATE TABLE projects (
  id uuid PRIMARY KEY,
  name varchar(200) NOT NULL CHECK (length(btrim(name)) > 0),
  case_type varchar(32) NOT NULL DEFAULT 'attack_surface' CHECK (case_type = 'attack_surface'),
  root_domain varchar(253) NOT NULL CHECK (root_domain = lower(root_domain) AND root_domain ~ '^[a-z0-9][a-z0-9.-]*[.][a-z0-9-]+$'),
  scope_json jsonb NOT NULL CHECK (jsonb_typeof(scope_json) = 'object' AND scope_json->>'root_domain' = root_domain),
  scope_version integer NOT NULL DEFAULT 1 CHECK (scope_version > 0),
  roe_reference varchar(200) NOT NULL CHECK (length(btrim(roe_reference)) > 0),
  confirmed_by varchar(100) NOT NULL CHECK (length(btrim(confirmed_by)) > 0),
  confirmed_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL,
  archived_at timestamptz
);

CREATE TABLE scans (
  id uuid PRIMARY KEY,
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE RESTRICT,
  retry_of_scan_id uuid,
  idempotency_key uuid NOT NULL UNIQUE,
  payload_hash char(64) NOT NULL CHECK (payload_hash ~ '^[0-9a-f]{64}$'),
  plan_hash char(64) NOT NULL CHECK (plan_hash ~ '^[0-9a-f]{64}$'),
  scope_snapshot jsonb NOT NULL CHECK (jsonb_typeof(scope_snapshot) = 'object'),
  config_snapshot jsonb NOT NULL CHECK (jsonb_typeof(config_snapshot) = 'object'),
  pipeline_id varchar(64) NOT NULL,
  pipeline_version varchar(32) NOT NULL,
  plan_snapshot jsonb NOT NULL CHECK (jsonb_typeof(plan_snapshot) = 'object'),
  step_state_json jsonb NOT NULL CHECK (jsonb_typeof(step_state_json) = 'array'),
  registry_revision varchar(100) NOT NULL,
  status varchar(16) NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','cancelling','completed','partial','failed','cancelled')),
  phase varchar(32) NOT NULL DEFAULT 'waiting',
  worker_session_id uuid,
  run_epoch integer NOT NULL DEFAULT 0 CHECK (run_epoch >= 0),
  created_at timestamptz NOT NULL,
  started_at timestamptz,
  finished_at timestamptz,
  cancel_requested_at timestamptz,
  heartbeat_at timestamptz,
  duration_ms bigint CHECK (duration_ms >= 0),
  queue_wait_ms bigint CHECK (queue_wait_ms >= 0),
  summary_json jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(summary_json) = 'object'),
  result_version integer CHECK (result_version = 1),
  final_event_sequence bigint,
  UNIQUE (id, project_id),
  CHECK ((status IN ('completed','partial','failed','cancelled')) = (finished_at IS NOT NULL AND result_version IS NOT NULL AND final_event_sequence IS NOT NULL)),
  CHECK (status IN ('completed','partial','failed','cancelled') OR (finished_at IS NULL AND result_version IS NULL AND final_event_sequence IS NULL)),
  CHECK (status NOT IN ('running','cancelling') OR (worker_session_id IS NOT NULL AND run_epoch > 0 AND started_at IS NOT NULL)),
  FOREIGN KEY (retry_of_scan_id, project_id) REFERENCES scans(id, project_id) ON DELETE RESTRICT
);
CREATE UNIQUE INDEX scans_one_active ON scans ((1)) WHERE status IN ('running','cancelling');
CREATE INDEX scans_queue ON scans (created_at, id) WHERE status = 'queued';
CREATE INDEX scans_project_history ON scans (project_id, created_at DESC, id DESC);

CREATE TABLE tool_runs (
  id uuid PRIMARY KEY,
  scan_id uuid NOT NULL REFERENCES scans(id) ON DELETE RESTRICT,
  step_id varchar(64) NOT NULL,
  tool_id varchar(64) NOT NULL,
  role varchar(16) NOT NULL CHECK (role IN ('collection','enrichment')),
  plugin_version varchar(32) NOT NULL,
  plugin_api_version varchar(32) NOT NULL,
  parser_version varchar(32) NOT NULL,
  binary_version varchar(100),
  input_contract varchar(64) NOT NULL,
  output_contract varchar(64) NOT NULL,
  input_refs jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(input_refs) = 'array'),
  provider_set jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(provider_set) = 'array'),
  argv_redacted jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(argv_redacted) = 'array'),
  config_fingerprint char(64) NOT NULL CHECK (config_fingerprint ~ '^[0-9a-f]{64}$'),
  status varchar(16) NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','succeeded','failed','cancelled','skipped')),
  run_epoch integer NOT NULL DEFAULT 0 CHECK (run_epoch >= 0),
  exit_code integer,
  error_code varchar(64),
  safe_message varchar(500),
  warnings_json jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(warnings_json) = 'array'),
  counters_json jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(counters_json) = 'object'),
  started_at timestamptz,
  finished_at timestamptz,
  duration_ms bigint CHECK (duration_ms >= 0),
  execution_duration_ms bigint CHECK (execution_duration_ms >= 0),
  UNIQUE (id, scan_id), UNIQUE (scan_id, step_id), UNIQUE (scan_id, tool_id),
  CHECK ((status IN ('succeeded','failed','cancelled','skipped')) = (finished_at IS NOT NULL)),
  CHECK (execution_duration_ms IS NULL OR duration_ms IS NULL OR execution_duration_ms <= duration_ms)
);

CREATE TABLE assets (
  id uuid PRIMARY KEY,
  scan_id uuid NOT NULL REFERENCES scans(id) ON DELETE RESTRICT,
  hostname varchar(253) NOT NULL CHECK (hostname = lower(hostname)),
  ip_addresses inet[] NOT NULL DEFAULT '{}',
  dns_observations jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(dns_observations) = 'array'),
  http_observations jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(http_observations) = 'array'),
  first_observed_at timestamptz NOT NULL,
  last_observed_at timestamptz NOT NULL,
  UNIQUE (id, scan_id), UNIQUE (scan_id, hostname), CHECK (first_observed_at <= last_observed_at)
);
CREATE TABLE raw_results (
  id uuid PRIMARY KEY,
  scan_id uuid NOT NULL REFERENCES scans(id) ON DELETE RESTRICT,
  tool_run_id uuid,
  producer_step_id varchar(64) NOT NULL,
  artifact_class varchar(16) NOT NULL CHECK (artifact_class IN ('raw','derived')),
  kind varchar(64) NOT NULL,
  contract_id varchar(64),
  schema_version varchar(32),
  relative_path text NOT NULL UNIQUE CHECK (relative_path !~ '(^/|(^|/)\.\.(/|$)|\\)' AND relative_path !~ '[[:cntrl:]]'),
  byte_size bigint NOT NULL CHECK (byte_size >= 0),
  record_count bigint CHECK (record_count >= 0),
  sha256 char(64) NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
  scope_fingerprint char(64) NOT NULL CHECK (scope_fingerprint ~ '^[0-9a-f]{64}$'),
  captured_at timestamptz NOT NULL,
  complete boolean NOT NULL,
  truncated boolean NOT NULL,
  verification_status varchar(20) NOT NULL DEFAULT 'not_checked' CHECK (verification_status IN ('not_checked','verified','missing','hash_mismatch','io_error')),
  verification_checked_at timestamptz,
  UNIQUE (id, scan_id),
  FOREIGN KEY (tool_run_id, scan_id) REFERENCES tool_runs(id, scan_id) ON DELETE RESTRICT,
  CHECK (NOT truncated OR NOT complete),
  CHECK (artifact_class <> 'raw' OR tool_run_id IS NOT NULL),
  CHECK (artifact_class <> 'derived' OR (contract_id IS NOT NULL AND schema_version IS NOT NULL)),
  CHECK ((verification_status = 'not_checked') = (verification_checked_at IS NULL))
);
CREATE TABLE asset_sources (
  id uuid PRIMARY KEY,
  scan_id uuid NOT NULL REFERENCES scans(id) ON DELETE RESTRICT,
  asset_id uuid NOT NULL,
  tool_run_id uuid NOT NULL,
  evidence_refs jsonb NOT NULL CHECK (jsonb_typeof(evidence_refs) = 'array' AND jsonb_array_length(evidence_refs) > 0),
  observed_at timestamptz NOT NULL,
  UNIQUE (asset_id, tool_run_id),
  FOREIGN KEY (asset_id, scan_id) REFERENCES assets(id, scan_id) ON DELETE RESTRICT,
  FOREIGN KEY (tool_run_id, scan_id) REFERENCES tool_runs(id, scan_id) ON DELETE RESTRICT
);
CREATE TABLE reports (
  id uuid PRIMARY KEY,
  scan_id uuid NOT NULL REFERENCES scans(id) ON DELETE RESTRICT,
  idempotency_key uuid NOT NULL UNIQUE,
  payload_hash char(64) NOT NULL CHECK (payload_hash ~ '^[0-9a-f]{64}$'),
  result_version integer NOT NULL CHECK (result_version = 1),
  metric_schema_version varchar(32) NOT NULL,
  report_kind varchar(16) NOT NULL CHECK (report_kind IN ('results','diagnostic')),
  metadata_snapshot jsonb NOT NULL CHECK (jsonb_typeof(metadata_snapshot) = 'object'),
  snapshot_sha256 char(64) NOT NULL CHECK (snapshot_sha256 ~ '^[0-9a-f]{64}$'),
  html_path text NOT NULL UNIQUE CHECK (html_path !~ '(^/|(^|/)\.\.(/|$)|\\)'),
  json_path text NOT NULL UNIQUE CHECK (json_path !~ '(^/|(^|/)\.\.(/|$)|\\)'),
  html_sha256 char(64) NOT NULL CHECK (html_sha256 ~ '^[0-9a-f]{64}$'),
  json_sha256 char(64) NOT NULL CHECK (json_sha256 ~ '^[0-9a-f]{64}$'),
  html_size bigint NOT NULL CHECK (html_size BETWEEN 1 AND 10485760),
  json_size bigint NOT NULL CHECK (json_size BETWEEN 1 AND 10485760),
  created_at timestamptz NOT NULL
);
CREATE TABLE scan_events (
  id uuid PRIMARY KEY,
  scan_id uuid NOT NULL REFERENCES scans(id) ON DELETE RESTRICT,
  sequence bigserial NOT NULL UNIQUE,
  event_key varchar(160) NOT NULL,
  event_class varchar(16) NOT NULL CHECK (event_class IN ('execution','verification')),
  tool_run_id uuid,
  step_id varchar(64),
  occurred_at timestamptz NOT NULL,
  code varchar(64) NOT NULL,
  level varchar(8) NOT NULL CHECK (level IN ('info','warning','error')),
  safe_message varchar(500) NOT NULL,
  data_json jsonb NOT NULL CHECK (jsonb_typeof(data_json) = 'object'),
  UNIQUE (scan_id, event_key), UNIQUE (scan_id, sequence),
  FOREIGN KEY (tool_run_id, scan_id) REFERENCES tool_runs(id, scan_id) ON DELETE RESTRICT
);
CREATE INDEX scan_events_cursor ON scan_events (scan_id, sequence);
CREATE INDEX scan_events_level_cursor ON scan_events (scan_id, level, sequence);
ALTER TABLE scans ADD CONSTRAINT scans_final_event_fk FOREIGN KEY (id, final_event_sequence)
  REFERENCES scan_events(scan_id, sequence) DEFERRABLE INITIALLY DEFERRED;

-- Trigger bảo vệ snapshot và evidence dù ứng dụng vô tình ghi ngoài luồng Repository.
CREATE FUNCTION guard_scan_update() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.status IN ('completed','partial','failed','cancelled') THEN
    RAISE EXCEPTION 'Scan terminal bất biến' USING ERRCODE = '23514';
  END IF;
  IF (NEW.id,NEW.project_id,NEW.idempotency_key,NEW.payload_hash,NEW.plan_hash,NEW.scope_snapshot,NEW.config_snapshot,NEW.plan_snapshot,NEW.created_at)
     IS DISTINCT FROM (OLD.id,OLD.project_id,OLD.idempotency_key,OLD.payload_hash,OLD.plan_hash,OLD.scope_snapshot,OLD.config_snapshot,OLD.plan_snapshot,OLD.created_at) THEN
    RAISE EXCEPTION 'Không sửa snapshot scan' USING ERRCODE = '23514';
  END IF;
  IF (NEW.pipeline_id,NEW.pipeline_version,NEW.registry_revision,NEW.retry_of_scan_id) IS DISTINCT FROM (OLD.pipeline_id,OLD.pipeline_version,OLD.registry_revision,OLD.retry_of_scan_id) THEN
    RAISE EXCEPTION 'Không sửa version hoặc liên kết snapshot' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER scan_snapshot_guard BEFORE UPDATE ON scans FOR EACH ROW EXECUTE FUNCTION guard_scan_update();

CREATE FUNCTION guard_result_write() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE parent_status text;
BEGIN
  IF TG_OP = 'DELETE' THEN RAISE EXCEPTION 'Không xóa kết quả' USING ERRCODE = '23514'; END IF;
  SELECT status INTO parent_status FROM scans WHERE id = NEW.scan_id FOR UPDATE;
  IF TG_TABLE_NAME = 'raw_results' AND TG_OP = 'UPDATE' THEN
    IF (to_jsonb(NEW) - 'verification_status' - 'verification_checked_at') IS DISTINCT FROM
       (to_jsonb(OLD) - 'verification_status' - 'verification_checked_at') THEN
      RAISE EXCEPTION 'Metadata artifact bất biến' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
  END IF;
  IF parent_status IN ('completed','partial','failed','cancelled') THEN
    RAISE EXCEPTION 'Không ghi kết quả sau terminal' USING ERRCODE = '23514';
  END IF;
  IF TG_TABLE_NAME = 'tool_runs' AND TG_OP = 'UPDATE' THEN
    IF OLD.status IN ('succeeded','failed','cancelled','skipped') THEN
      RAISE EXCEPTION 'Tool run terminal bất biến' USING ERRCODE = '23514';
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER run_result_guard BEFORE INSERT OR UPDATE OR DELETE ON tool_runs FOR EACH ROW EXECUTE FUNCTION guard_result_write();
CREATE TRIGGER asset_result_guard BEFORE INSERT OR UPDATE OR DELETE ON assets FOR EACH ROW EXECUTE FUNCTION guard_result_write();
CREATE TRIGGER source_result_guard BEFORE INSERT OR UPDATE OR DELETE ON asset_sources FOR EACH ROW EXECUTE FUNCTION guard_result_write();
CREATE TRIGGER raw_result_guard BEFORE INSERT OR UPDATE OR DELETE ON raw_results FOR EACH ROW EXECUTE FUNCTION guard_result_write();

CREATE FUNCTION guard_append_only() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'Bản ghi append-only' USING ERRCODE = '23514'; END $$;
CREATE TRIGGER event_append_only BEFORE UPDATE OR DELETE ON scan_events FOR EACH ROW EXECUTE FUNCTION guard_append_only();
CREATE TRIGGER report_append_only BEFORE UPDATE OR DELETE ON reports FOR EACH ROW EXECUTE FUNCTION guard_append_only();
CREATE FUNCTION guard_event_insert() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE parent_status text;
BEGIN
  SELECT status INTO parent_status FROM scans WHERE id = NEW.scan_id FOR UPDATE;
  IF NEW.event_class = 'execution' AND parent_status IN ('completed','partial','failed','cancelled') THEN
    RAISE EXCEPTION 'Execution event đã đóng' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER event_terminal_guard BEFORE INSERT ON scan_events FOR EACH ROW EXECUTE FUNCTION guard_event_insert();
