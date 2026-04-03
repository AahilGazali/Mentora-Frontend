import { SessionRoom } from "../../../components/session/SessionRoom";

export default function SessionPage({
  params
}: {
  params: { id: string };
}) {
  return <SessionRoom sessionId={params.id} />;
}

