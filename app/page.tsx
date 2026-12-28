import { ControlRoom } from "@/components/control-room";
import { GuardProvider } from "@/components/guard-store";

export default function Home() {
  return (
    <GuardProvider>
      <ControlRoom />
    </GuardProvider>
  );
}
