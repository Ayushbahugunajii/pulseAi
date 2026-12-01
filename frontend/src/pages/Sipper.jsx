import AppLayout from "@/components/layout/AppLayout";
import SipperWorkspace from "@/components/slack/SipperWorkspace";

export default function Sipper() {
  return (
    <AppLayout boardName="Sipper">
      <main className="flex-1 min-h-0 flex flex-col overflow-hidden">
        <SipperWorkspace />
      </main>
    </AppLayout>
  );
}
