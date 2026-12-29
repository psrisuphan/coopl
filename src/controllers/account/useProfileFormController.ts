import { useEffect, useState } from "react";
import { createProfileFormHandlers, type SaveStatus } from "@/handlers/account/profileFormHandlers";
import type { SignedInAccount } from "@/models/account/Account";
import type { ProfileDetails, ProfileField } from "@/models/account/Profile";
import {
  displayName,
  findProfileProblem,
  formatCompanyAddress,
  hasChanges,
  isProfileComplete,
  MAX_LENGTHS,
  toggleWeekday,
} from "@/rules/account/profileRules";
import { useConfirm } from "@/shared/components/ConfirmDialog/confirmContext";
import { blankContact } from "@/shared/lib/contacts";
import { DEFAULT_WORKING_DAYS } from "@/shared/lib/days";
import { useLanguage } from "@/shared/i18n/languageContext";
import { shortWeekdayNames, weekdayNames } from "@/shared/lib/localDate";
import { CONTACT_MAX_LENGTHS, type ContactField } from "@/shared/models/ProfileContact";

export type ProfileSection = "internship" | "personal" | "company" | "contacts" | "education";

/** State and actions of the profile form. */
export function useProfileFormController(
  { profile, saveProfile }: SignedInAccount,
  onSaved: () => void,
  initialSection: ProfileSection = "internship",
) {
  const { language, t } = useLanguage();
  const confirm = useConfirm();
  const [details, setDetails] = useState<ProfileDetails>(profile);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [section, setSection] = useState<ProfileSection>(initialSection);
  // Agreeing to the privacy notice is part of setting up, not of later edits.
  const isFirstTime = !isProfileComplete(profile);
  const [hasAgreed, setHasAgreed] = useState(!isFirstTime);
  const [isReadingPolicy, setIsReadingPolicy] = useState(false);
  const [expandedContacts, setExpandedContacts] = useState<Set<string>>(() => new Set());
  const [pendingContactFocus, setPendingContactFocus] = useState<string | null>(null);

  useEffect(() => {
    if (!pendingContactFocus) return;
    const frame = requestAnimationFrame(() => {
      const card = document.querySelector<HTMLElement>(`[data-contact-id="${pendingContactFocus}"]`);
      card?.scrollIntoView({ block: "start" });
      card?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
      setPendingContactFocus(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [pendingContactFocus]);

  function toggleContact(id: string) {
    setExpandedContacts((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const selected = details.workingDays ?? DEFAULT_WORKING_DAYS;
  const problem = findProfileProblem(details);
  const isSaving = status === "saving";
  const hasUnsavedChanges = !isFirstTime && hasChanges(profile, details);
  const { change, save, changeContacts } = createProfileFormHandlers({
    details,
    isSaving,
    updateDetails: setDetails,
    setStatus,
    saveProfile,
    onSaved,
  });

  async function requestClose() {
    if (isSaving) return;
    if (hasUnsavedChanges && !(await confirm({
      message: t("account.profile.confirmDiscard"),
      confirmLabel: t("account.profile.discard"),
    }))) return;
    onSaved();
  }

  return {
    /** Props of the control for one part of the profile. */
    field: (key: ProfileField) => ({
      value: details[key] ?? "",
      onChange: (value: string) => change(key, value),
    }),
    contacts: (details.contacts ?? []).map((contact) => ({
      id: contact.id,
      name: contact.name,
      position: contact.position,
      department: contact.department,
      phone: contact.phone,
      fax: contact.fax,
      email: contact.email,
      address: contact.address,
      postcode: contact.postcode,
      sameAsCompanyAddress: contact.sameAsCompanyAddress,
      expanded: expandedContacts.has(contact.id),
      toggle() {
        toggleContact(contact.id);
      },
      change(field: ContactField, value: string) {
        changeContacts((list) => list.map((item) =>
          item.id === contact.id ? { ...item, [field]: value } : item));
      },
      changeSameAddress(value: boolean) {
        changeContacts((list) => list.map((item) =>
          item.id === contact.id ? { ...item, sameAsCompanyAddress: value } : item));
      },
      async remove() {
        if (!(await confirm({
          message: t("account.profile.confirmRemoveContact"),
          confirmLabel: t("account.profile.removeContact"),
        }))) return;
        changeContacts((list) => list.filter((item) => item.id !== contact.id));
        setExpandedContacts((current) => {
          if (!current.has(contact.id)) return current;
          const next = new Set(current);
          next.delete(contact.id);
          return next;
        });
      },
    })),
    contactLimits: CONTACT_MAX_LENGTHS,
    companyAddressText: [formatCompanyAddress(details), details.companyPostcode?.trim()]
      .filter(Boolean).join(" "),
    addContact() {
      const id = crypto.randomUUID();
      changeContacts((current) => [...current, blankContact(id)]);
      setExpandedContacts((current) => new Set(current).add(id));
      setPendingContactFocus(id);
    },
    weekdays: weekdayNames(language).map((name, index) => ({
      name,
      label: shortWeekdayNames(language)[index],
      checked: selected.includes(String(index)),
      toggle: () => change("workingDays", toggleWeekday(selected, index)),
    })),
    scheduleError: problem === "invalid-working-days",
    hasScheduleError: problem === "end-before-start" || problem === "invalid-working-days",
    maxLengths: MAX_LENGTHS,
    periodError: problem === "end-before-start" ? t("account.profile.periodError") : undefined,
    isFirstTime,
    isSaving,
    section,
    setSection,
    profileName: displayName(profile),
    profileEmail: profile.email,
    hasUnsavedChanges,
    hasAgreed,
    setHasAgreed,
    isReadingPolicy,
    openPolicy: () => setIsReadingPolicy(true),
    closePolicy: () => setIsReadingPolicy(false),
    acceptPolicy() {
      setHasAgreed(true);
      setIsReadingPolicy(false);
    },
    canSave: !problem && hasAgreed && !isSaving && (isFirstTime || hasUnsavedChanges),
    save,
    requestClose,
    hasFailed: status === "failed",
    submitLabel: isSaving
      ? t("account.profile.saving")
      : isFirstTime ? t("account.profile.startUsing") : t("account.profile.save"),
  };
}
