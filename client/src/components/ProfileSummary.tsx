import { describeAnswers, getRole, type RoleProfile } from '@app/shared';

/** Read-only view of any role profile, driven by its questionnaire config. */
export function ProfileSummary({ profile, hideName = false }: { profile: RoleProfile; hideName?: boolean }) {
  const role = getRole(profile.role);
  const lines = describeAnswers(role.questionnaire, profile.answers).filter(
    (l) => !hideName || l.questionId !== role.displayNameQuestionId,
  );
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
      {lines.map((l) => (
        <div key={l.questionId}>
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{l.title}</dt>
          <dd className="mt-0.5 text-sm text-slate-800">{l.value}</dd>
        </div>
      ))}
    </dl>
  );
}
