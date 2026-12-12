import { useSearchParams } from "react-router-dom";

import GuestPass from "../Components/GuestPass";

// Public pass page opened from the WhatsApp link:
//   /ticket?qr=<8-digit invitationId>
// The pass look (background / logo) comes from the event itself (Create / Edit Event -> tab 2).
export default function Ticket() {
  const [searchParams] = useSearchParams();
  const invitationId = searchParams.get("qr") || "";

  return <GuestPass invitationId={invitationId} />;
}
