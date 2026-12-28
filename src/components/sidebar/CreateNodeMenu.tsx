import { useI18n } from '../../i18n';
import type { SceneNode } from '../../model/scene';
import type { CreateAction } from '../../studio/actions';

export function CreateNodeMenu({ actions, onCreate, insert = false }: {
  actions: CreateAction[];
  onCreate(node: SceneNode): void;
  insert?: boolean;
}) {
  const { t } = useI18n();
  const label = t(insert ? 'create.insert' : 'create.add');
  return (
    <select
      className="studio-select"
      style={{ maxWidth: 142, minWidth: 0, fontSize: 12 }}
      aria-label={label}
      value=""
      onChange={e => {
        const action = actions.find(a => a.id === e.target.value);
        if (action && !action.unavailable) onCreate(action.create());
      }}
    >
      <option value="" disabled>+ {label}</option>
      {actions.map(action => (
        <option key={action.id} value={action.id} disabled={!!action.unavailable}>
          {action.label}{action.unavailable ? ' · ' + t(action.unavailable) : ''}
        </option>
      ))}
    </select>
  );
}
