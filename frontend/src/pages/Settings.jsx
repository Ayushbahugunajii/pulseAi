import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { usePulseStore } from '@/store/usePulseStore';
import AppLayout from '@/components/layout/AppLayout';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Field from '@/components/ui/Field';
import Toggle from '@/components/ui/Toggle';
import { Avatar } from '@/components/ui/Avatar';

export default function Settings({ members = false }) {
  const { workspace, profile, updateProfile, addMember } = usePulseStore();
  const [form, setForm] = useState(profile);
  const [invite, setInvite] = useState(false);
  const [email, setEmail] = useState('');
  const [connected, setConnected] = useState(false);

  if (members) {
    return (
      <AppLayout>
        <main className="p-6 md:p-8 max-w-4xl w-full">
          <div className="flex justify-between items-end mb-7">
            <div>
              <h1 className="text-2xl font-bold">Members</h1>
              <p className="text-sm text-textSecondary mt-1">Manage who can access your workspace.</p>
            </div>
            <Button onClick={() => setInvite(true)}>
              <UserPlus size={16} />
              Invite member
            </Button>
          </div>
          <div className="bg-panel rounded-xl border border-border overflow-hidden">
            {workspace.members.map((m, i) => (
              <div key={m.id} className="p-4 border-b border-border last:border-0 flex items-center gap-3">
                <Avatar user={m} />
                <div className="flex-1">
                  <div className="text-sm font-semibold">
                    {m.name} {i === 0 && <span className="text-[10px] bg-accent/50 px-1.5 py-0.5 rounded ml-1">You</span>}
                  </div>
                  <div className="text-xs text-textSecondary">{m.email}</div>
                </div>
                <select className="h-8 rounded border border-border bg-panelAlt text-xs px-2">
                  <option>{i === 0 ? 'Owner' : 'Member'}</option>
                  <option>Admin</option>
                  <option>Member</option>
                </select>
                <button className="text-xs text-danger hover:underline">Remove</button>
              </div>
            ))}
          </div>
        </main>
        {invite && (
          <Modal title="Invite a member" onClose={() => setInvite(false)}>
            <div className="p-5">
              <Field label="Email address" value={email} onChange={setEmail} placeholder="teammate@company.com" />
              <label className="block mt-4">
                <span className="block text-xs font-semibold text-textSecondary mb-1.5">Role</span>
                <select className="w-full h-10 px-3 border border-border rounded-lg bg-panelAlt text-sm">
                  <option>Member</option>
                  <option>Admin</option>
                </select>
              </label>
              <div className="flex justify-end gap-2 mt-5">
                <Button variant="outline" onClick={() => setInvite(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    // NOTE: this is still mock/local-only. Wire this up to
                    // POST /api/invites (see the backend invite routes) to
                    // actually persist and, later, email the invite.
                    if (email) {
                      addMember({
                        id: `pending-${Date.now()}`,
                        name: 'Pending invite',
                        email,
                        avatar_url: `https://i.pravatar.cc/80?u=${email}`,
                      });
                    }
                    setInvite(false);
                    setEmail('');
                  }}
                >
                  Send invite
                </Button>
              </div>
            </div>
          </Modal>
        )}
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <main className="p-6 md:p-8 max-w-3xl w-full">
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-textSecondary mt-1 mb-7">Make Pulse feel like your own workspace.</p>
        <section className="bg-panel rounded-xl border border-border p-5 mb-5">
          <h2 className="font-bold mb-4">Profile</h2>
          <div className="flex items-center gap-4 mb-5">
            <Avatar user={form} size="lg" />
            <div>
              <div className="font-semibold">{form.name}</div>
              <div className="text-xs text-textSecondary">Profile photo</div>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
            <Field label="Email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
          </div>
          <Button className="mt-5" onClick={() => updateProfile(form)}>
            Save changes
          </Button>
        </section>
        <section className="bg-panel rounded-xl border border-border p-5 mb-5">
          <h2 className="font-bold mb-1">Integrations</h2>
          <p className="text-xs text-textSecondary mb-4">Connect the tools your team already uses.</p>
          <div className="flex items-center justify-between bg-panelAlt rounded-lg p-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded bg-[#CFDBD5] flex items-center justify-center font-bold">#</div>
              <div>
                <div className="text-sm font-semibold">Slack</div>
                <div className="text-xs text-textSecondary">Get updates where your team talks.</div>
              </div>
            </div>
            <Button variant={connected ? 'outline' : 'primary'} onClick={() => setConnected(!connected)}>
              {connected ? 'Connected ✓' : 'Connect Slack'}
            </Button>
          </div>
        </section>
        <section className="bg-panel rounded-xl border border-border p-5">
          <h2 className="font-bold mb-3">Preferences</h2>
          <Toggle label="Email notifications" detail="Get notified about assignments and mentions." />
          <Toggle label="Compact cards" detail="Show more information at a glance." />
          <Toggle label="Weekly progress digest" detail="A Monday summary of your workspace." />
        </section>
      </main>
    </AppLayout>
  );
}
