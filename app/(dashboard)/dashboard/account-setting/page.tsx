import AccountTab from "@/components/pages/(dashboard)/account-setting/account-tab";
import TopHeader from "@/components/pages/(dashboard)/dashboard/top-header";

export default function AccountSetting() {
  return (
    <>
      {/* header area start */}
      <TopHeader title="Account Settings" subTitle="  Manage your membership and preferences" />
      {/* header area end */}

      {/* account setting tab start */}
      <AccountTab />
      {/* account setting tab end */}
    </>
  );
}
