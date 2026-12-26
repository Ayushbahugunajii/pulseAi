import { usePulseStore } from "@/store/usePulseStore";
import SipperWorkspace from "@/components/slack/SipperWorkspace";

export default function SlackModal() {
  const { slackOpen, closeSlack } = usePulseStore();

  if (!slackOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#090B0E] overflow-hidden animate-fade-in">
      <SipperWorkspace isModal onClose={closeSlack} />
    </div>
  );
}
