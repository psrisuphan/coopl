import type { ReactNode } from "react";
import { Button } from "@/shared/ui/Button";
import { PageBody } from "@/shared/ui/PageBody";
import { PageTitle } from "@/shared/ui/PageTitle";
import { useAccount, type SignedInAccount } from "../controllers/AccountProvider";

interface AccountGateProps {
  /** Title of the page behind the gate. */
  title: string;
  /** What signing in is for. */
  reason: string;
  children: (account: SignedInAccount) => ReactNode;
}

/** Shows a page only to someone who is signed in, and helps everyone else. */
export function AccountGate({ title, reason, children }: AccountGateProps) {
  const account = useAccount();
  if (account.status === "signed-in") return children(account);

  return (
    <PageBody>
      <PageTitle>{title}</PageTitle>
      <h1>{title}</h1>
      {account.status === "unavailable" && <p>เว็บนี้ยังไม่เปิดให้เข้าสู่ระบบ</p>}
      {account.status === "loading" && <p role="status">กำลังโหลดบัญชี…</p>}
      {account.status === "signed-out" && (
        <>
          <p>{reason}</p>
          <Button onClick={account.signIn}>เข้าสู่ระบบด้วย Google</Button>
        </>
      )}
      {account.status === "failed" && (
        <>
          <p>โหลดบัญชีไม่สำเร็จ หน้าเอกสารยังใช้งานได้ตามปกติ</p>
          <Button onClick={account.retry}>ลองอีกครั้ง</Button>
        </>
      )}
    </PageBody>
  );
}
