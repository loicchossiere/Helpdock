import { HC_NAME_MAX } from '@helpdock/schemas';
import { TextField } from '@mui/material';
import { type ReactNode, useId, useState } from 'react';
import { useT } from '../../app/i18n.js';
import { ConfirmDialog } from '../../ui/confirm-dialog.tsx';
import { Field } from '../../ui/field.tsx';

export interface Names {
  readonly en: string;
  readonly ar: string;
  readonly fr?: string | undefined;
}

/**
 * Naming a new category or section: a name per language in the
 * DESIGN §6.4 Dialog. One is enough; the other languages fall back
 * to it on the help center, as a missing translation does.
 */
export function NamesDialog({
  open,
  title,
  body,
  busy,
  onSubmit,
  onClose,
}: {
  readonly open: boolean;
  readonly title: string;
  readonly body: string;
  readonly busy: boolean;
  onSubmit(names: Names): void;
  onClose(): void;
}): ReactNode {
  const t = useT();
  const enId = useId();
  const arId = useId();
  const frId = useId();
  const [names, setNames] = useState<Names>({ en: '', ar: '', fr: '' });
  const empty = [names.en, names.ar, names.fr ?? ''].every((name) => name.trim() === '');

  const close = (): void => {
    setNames({ en: '', ar: '', fr: '' });
    onClose();
  };

  return (
    <ConfirmDialog
      open={open}
      title={title}
      body={body}
      busy={busy}
      confirmLabel={t('helpCenter:tree.dialog.create')}
      confirmDisabled={empty}
      onClose={close}
      onConfirm={() => {
        onSubmit({ en: names.en.trim(), ar: names.ar.trim(), fr: names.fr?.trim() ?? '' });
        setNames({ en: '', ar: '', fr: '' });
      }}
    >
      <Field id={enId} label={t('helpCenter:tree.dialog.english')}>
        <TextField
          id={enId}
          size="small"
          value={names.en}
          autoFocus
          onChange={(event) => {
            setNames({ ...names, en: event.target.value });
          }}
          slotProps={{ htmlInput: { maxLength: HC_NAME_MAX, lang: 'en', dir: 'ltr' } }}
        />
      </Field>
      <Field id={arId} label={t('helpCenter:tree.dialog.arabic')}>
        <TextField
          id={arId}
          size="small"
          value={names.ar}
          onChange={(event) => {
            setNames({ ...names, ar: event.target.value });
          }}
          slotProps={{ htmlInput: { maxLength: HC_NAME_MAX, lang: 'ar', dir: 'rtl' } }}
        />
      </Field>
      <Field id={frId} label={t('helpCenter:tree.dialog.french')}>
        <TextField
          id={frId}
          size="small"
          value={names.fr ?? ''}
          onChange={(event) => {
            setNames({ ...names, fr: event.target.value });
          }}
          slotProps={{ htmlInput: { maxLength: HC_NAME_MAX, lang: 'fr', dir: 'ltr' } }}
        />
      </Field>
    </ConfirmDialog>
  );
}
