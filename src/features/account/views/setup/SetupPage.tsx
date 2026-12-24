import { Navigate } from "react-router";
import { Button } from "@/shared/components/Button/Button";
import { ROUTES } from "@/shared/config/routes";
import { isProfileComplete } from "../../rules/profileRules";
import { AccountGate } from "../gate/AccountGate";
import { ProfileForm } from "../profile/ProfileForm";
import { WelcomeLayout } from "../welcome/WelcomeLayout";

/** First visit: the internship dates are needed before anything else. */
export function SetupPage() {
  return (
    <AccountGate>
      {(account) =>
        // Saving completes the profile, which moves on to the home page.
        isProfileComplete(account.profile) ? (
          <Navigate to={ROUTES.home} replace />
        ) : (
          <WelcomeLayout
            title="รายละเอียดส่วนตัว"
            back={
              <Button variant="quiet" icon="arrow_back" onClick={account.signOut}>
                กลับหน้าเข้าสู่ระบบ
              </Button>
            }
          >
            <ProfileForm account={account} />
          </WelcomeLayout>
        )
      }
    </AccountGate>
  );
}
