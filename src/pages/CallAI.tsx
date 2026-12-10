import { Awaiting, Card, Page } from '../components/ui';

export default function CallAI() {
  return (
    <Page title="Call AI" subtitle="Scores every recorded setter call and pulls out objections and pain points. It reads call recordings from GoHighLevel, so it has no data yet.">
      <Card title="How it will work">
        <ol className="list-decimal space-y-1.5 pl-5 text-[13px] text-ink2">
          <li>GoHighLevel records each call made through its dialler.</li>
          <li>Signal fetches new recordings every few hours and transcribes them.</li>
          <li>Each call is scored against the setter script: opener, discovery, objection handling, booking ask.</li>
          <li>Scores roll up to the setter leaderboard on Call Center; objections and pain points roll up per client.</li>
        </ol>
      </Card>
      <Awaiting items={[
        'Call score per setter, with the weakest part of the script',
        'Most common objections, and how often each one is overcome',
        'Homeowner pain points by client',
        'Calls to review: low scores and lost bookings',
      ]} note="Needs the GoHighLevel token, call recording turned on in each sub-account, and a transcription service. Nothing here is estimated." />
    </Page>
  );
}
