import { useState } from "react";
import { Link } from "react-router";
import { ROUTES } from "@/shared/config/routes";
import { monthOf, monthRange, today } from "@/shared/lib/days";
import { formatThaiDate, formatThaiMonth } from "@/shared/lib/thaiDate";
import { Button } from "@/shared/ui/Button";
import { PageBody } from "@/shared/ui/PageBody";
import { PageTitle } from "@/shared/ui/PageTitle";
import { SelectField } from "@/shared/ui/SelectField";
import { entriesInRange, STATUS_LABELS, STATUSES, type EntryMap } from "../domain/entry";
import type { LogOwner } from "../domain/owner";
import { EntryTable } from "./EntryTable";
import styles from "./ReportPage.module.css";
import { WithEntries } from "./WithEntries";

const TITLE = "รายงานบันทึกประจำเดือน";

export function ReportPage({ owner }: { owner: LogOwner }) {
  return (
    <PageBody>
      <PageTitle>{TITLE}</PageTitle>
      <WithEntries owner={owner}>
        {(log) => <Report owner={owner} entries={log.entries} />}
      </WithEntries>
    </PageBody>
  );
}

/** A page made for printing; everything marked `data-no-print` is left out. */
function Report({ owner, entries }: { owner: LogOwner; entries: EntryMap }) {
  const [month, setMonth] = useState(monthOf(today()));
  const months = new Set([...[...entries.keys()].map(monthOf), monthOf(today())]);
  const { start, end } = monthRange(month);
  const monthEntries = entriesInRange(entries, start, end);
  const totals = [
    { label: "วันที่มีบันทึก", count: monthEntries.length },
    ...STATUSES.map((status) => ({
      label: STATUS_LABELS[status],
      count: monthEntries.filter((entry) => entry.status === status).length,
    })),
  ];

  return (
    <>
      <div data-no-print className={styles.controls}>
        <Link to={ROUTES.dailyLog}>บันทึกงานรายวัน</Link>
        <SelectField
          label="เดือน"
          value={month}
          onChange={setMonth}
          options={[...months]
            .sort()
            .reverse()
            .map((value) => ({ value, label: formatThaiMonth(value) }))}
        />
        <Button onClick={() => window.print()}>พิมพ์ / บันทึกเป็น PDF</Button>
      </div>

      <article className={styles.report}>
        <h1>{TITLE}</h1>
        <p className={styles.month}>{formatThaiMonth(month)}</p>
        <p>
          ผู้บันทึก {owner.name} · ออกรายงานเมื่อ {formatThaiDate(today())}
        </p>
        <ul className={styles.totals}>
          {totals.map(({ label, count }) => (
            <li key={label}>
              <strong>{count}</strong> {label}
            </li>
          ))}
        </ul>
        {monthEntries.length ? (
          <EntryTable entries={monthEntries} />
        ) : (
          <p>ไม่มีบันทึกในเดือนนี้</p>
        )}
      </article>
    </>
  );
}
