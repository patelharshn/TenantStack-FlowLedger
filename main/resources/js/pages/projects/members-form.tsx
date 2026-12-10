import { useState } from 'react';
import { router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { MemberChecklist } from './form';
import { Project, SimpleUser } from './types';

interface MembersFormProps {
    project: Project;
    users: SimpleUser[];
    onSuccess: () => void;
}

export default function MembersForm({ project, users, onSuccess }: MembersFormProps) {
    const { t } = useTranslation();
    const [selected, setSelected] = useState<number[]>(project.member_ids || []);
    const [processing, setProcessing] = useState(false);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        router.post(route('projects.members', project.id), { member_ids: selected }, {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => setProcessing(false),
            onSuccess: () => onSuccess()
        });
    };

    return (
        <DialogContent className="max-w-md">
            <DialogHeader>
                <DialogTitle>{t('Project Members')}</DialogTitle>
            </DialogHeader>
            <form onSubmit={submit} className="space-y-4">
                <MemberChecklist users={users} selected={selected} onChange={setSelected} />

                <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={onSuccess}>
                        {t('Cancel')}
                    </Button>
                    <Button type="submit" disabled={processing}>
                        {processing ? t('Updating...') : t('Update')}
                    </Button>
                </div>
            </form>
        </DialogContent>
    );
}
