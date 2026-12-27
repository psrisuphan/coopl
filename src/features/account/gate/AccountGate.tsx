import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useAccount } from "@/controllers/account/accountContext";
import type { SignedInAccount } from "@/models/account/Account";
import { Button } from "@/shared/components/Button/Button";
import { Loading } from "@/shared/components/Loading/Loading";
import { Notice } from "@/shared/components/Notice/Notice";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { ROUTES } from "@/shared/config/routes";

interface AccountGateProps {
  children: (account: SignedInAccount) => ReactNode;
}

/** Shows its content only to someone who is signed in. */
export function AccountGate({ children }: AccountGateProps) {
  const account = useAccount();

  switch (account.status) {
    case "signed-in":
      return children(account);
    case "loading":
      return <Loading label="กำลังโหลดข้อมูลบัญชี…" />;
    case "failed":
      return (
        <PageBody>
          <Notice tone="error">
            โหลดข้อมูลบัญชีไม่สำเร็จ แต่ยังกรอกแบบฟอร์มได้ตามปกติ
            <Button variant="quiet" onClick={account.retry}>
              ลองอีกครั้ง
            </Button>
          </Notice>
        </PageBody>
      );
    default:
      return <Navigate to={ROUTES.login} replace />;
  }
}
