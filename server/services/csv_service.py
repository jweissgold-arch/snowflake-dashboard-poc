import io
import csv
from app.logger import get_logger

logger = get_logger(__name__)


class CsvService:
    @staticmethod
    def rows_to_csv(rows: list[dict]) -> str:
        """Convert a list of dicts to a CSV string."""
        if not rows:
            return ""

        output = io.StringIO()
        writer = csv.DictWriter(output, fieldnames=rows[0].keys())
        writer.writeheader()
        writer.writerows(rows)
        return output.getvalue()
