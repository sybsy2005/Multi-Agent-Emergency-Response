"""Start the web console, incident CLI or interactive exercise workflow."""
import sys

# Incident intake stays available independently of models and external tools.
if __name__ == "__main__" and sys.argv[1:2] == ["web"]:
    from webconsole.server import main as web_main
    web_main(sys.argv[2:])
    sys.exit(0)
if __name__ == "__main__" and sys.argv[1:2] == ["incident"]:
    import psycopg
    from incidents.cli import main as incident_main
    try:
        incident_main(sys.argv[2:] or ["--help"])
    except (ValueError, OSError) as exc:
        sys.exit(str(exc))
    except psycopg.OperationalError as exc:
        sys.exit(f"事件数据库不可用。可运行 python -m incidents.start_db 后重试。\n{exc}")
    except psycopg.Error as exc:
        sys.exit(f"接报操作未完成：{exc.diag.message_primary or exc}")
    sys.exit(0)

from incidents.report_input import parse_input
from exercises.cli import main, run_emergency_response, run_emergency_response_stream


if __name__ == "__main__":
    main()
