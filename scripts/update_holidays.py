# /// script
# requires-python = ">=3.12"
# dependencies = ["holidays"]
# ///
"""Write the Thai public holidays that the daily log uses.

Some holidays follow the moon and others are announced each year, so they come
from the `holidays` package. Run this when the tests say next year is missing,
or after the government announces a new holiday:

    uv run scripts/update_holidays.py
"""

import json
from datetime import date
from pathlib import Path

import holidays

OUTPUT = Path(__file__).parents[1] / "src/data/dailyLog/holidays.json"
OUTPUT_EN = Path(__file__).parents[1] / "src/data/dailyLog/holidayNamesEn.json"
FIRST_YEAR = 2025
YEARS_AHEAD = 5

# The package lists Children's Day as a public holiday, but it is a working day.
WORKING_DAYS = {"วันเด็กแห่งชาติ"}


def main() -> None:
    years = range(FIRST_YEAR, date.today().year + YEARS_AHEAD + 1)
    calendar = holidays.Thailand(years=years, categories="public", language="th")
    english = holidays.Thailand(years=years, categories="public", language="en")
    names = {
        day.isoformat(): name
        for day, name in sorted(calendar.items())
        if name not in WORKING_DAYS
    }
    names_en = {day: english[date.fromisoformat(day)] for day in names}
    OUTPUT.write_text(json.dumps(names, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    OUTPUT_EN.write_text(json.dumps(names_en, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(names)} holidays for {years.start}-{years.stop - 1}")


if __name__ == "__main__":
    main()
