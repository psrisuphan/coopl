import { Link } from "react-router";
import { ROUTES } from "@/shared/config/routes";
import { PageBody } from "@/shared/ui/PageBody";
import { PageTitle } from "@/shared/ui/PageTitle";

export function NotFoundPage() {
  return (
    <PageBody>
      <PageTitle>ไม่พบหน้านี้</PageTitle>
      <h1>ไม่พบหน้านี้</h1>
      <p>
        ลิงก์อาจผิดหรือหน้าถูกย้ายแล้ว <Link to={ROUTES.home}>กลับหน้าหลัก</Link>
      </p>
    </PageBody>
  );
}
