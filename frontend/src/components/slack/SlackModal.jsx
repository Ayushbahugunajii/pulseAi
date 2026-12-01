import { usePulseStore } from "@/store/usePulseStore";
import SipperWorkspace from "@/components/slack/SipperWorkspace";

export default function SlackModal() {
  const { slackOpen, closeSlack } = usePulseStore();

  if (!slackOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-fade-in">
      <SipperWorkspace isModal onClose={closeSlack} />
    </div>
  );
}
