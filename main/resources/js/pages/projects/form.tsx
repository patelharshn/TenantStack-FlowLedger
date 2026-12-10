import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { DatePicker } from '@/components/ui/date-picker';
import { ColorPicker } from '@/components/ui/color-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import InputError from '@/components/ui/input-error';
import { ProjectFormData, SimpleUser } from './types';

interface MemberChecklistProps {
    users: SimpleUser[];
    selected: number[];
    onChange: (selected: number[]) => void;
}

export function MemberChecklist({ users, selected, onChange }: MemberChecklistProps) {
    const { t } = useTranslation();

    const toggle = (id: number, checked: boolean) => {
        onChange(checked ? [...selected, id] : selected.filter((item) => item !== id));
    };

    return (
        <div className="max-h-40 overflow-y-auto rounded-md border p-2 space-y-2">
            {users.length === 0 && (
                <p className="text-sm text-muted-foreground">{t('No users found')}</p>
            )}
            {users.map((user) => (
                <div key={user.id} className="flex items-center gap-2">
                    <Checkbox
                        id={`member-${user.id}`}
                        checked={selected.includes(user.id)}
                        onCheckedChange={(checked) => toggle(user.id, checked === true)}
                    />
                    <Label htmlFor={`member-${user.id}`} className="font-normal">{user.name}</Label>
                </div>
            ))}
        </div>
    );
}

interface ProjectFormFieldsProps {
    data: ProjectFormData;
    setData: (key: keyof ProjectFormData, value: any) => void;
    errors: Partial<Record<keyof ProjectFormData | string, string>>;
    users: SimpleUser[];
}

export default function ProjectFormFields({ data, setData, errors, users }: ProjectFormFieldsProps) {
    const { t } = useTranslation();

    return (
        <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <Label htmlFor="name">{t('Name')}</Label>
                    <Input
                        id="name"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        placeholder={t('Enter project name')}
                        required
                    />
                    <InputError message={errors.name} />
                </div>

                <div>
                    <Label>{t('Color')}</Label>
                    <ColorPicker value={data.color} onChange={(value) => setData('color', value)} />
                    <InputError message={errors.color} />
                </div>
            </div>

            <div>
                <Label htmlFor="description">{t('Description')}</Label>
                <Textarea
                    id="description"
                    value={data.description}
                    onChange={(e) => setData('description', e.target.value)}
                    placeholder={t('Enter description')}
                    rows={3}
                />
                <InputError message={errors.description} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <Label htmlFor="start_date">{t('Start Date')}</Label>
                    <DatePicker
                        value={data.start_date}
                        onChange={(value) => setData('start_date', value)}
                    />
                    <InputError message={errors.start_date} />
                </div>

                <div>
                    <Label htmlFor="end_date">{t('End Date')}</Label>
                    <DatePicker
                        value={data.end_date}
                        onChange={(value) => setData('end_date', value)}
                    />
                    <InputError message={errors.end_date} />
                </div>
            </div>

            <div>
                <Label htmlFor="owner_id">{t('Owner')}</Label>
                <Select value={data.owner_id} onValueChange={(value) => setData('owner_id', value)}>
                    <SelectTrigger>
                        <SelectValue placeholder={t('Select owner')} />
                    </SelectTrigger>
                    <SelectContent>
                        {users.map((user) => (
                            <SelectItem key={user.id} value={user.id.toString()}>{user.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <InputError message={errors.owner_id} />
            </div>

            <div>
                <Label>{t('Members')}</Label>
                <MemberChecklist
                    users={users}
                    selected={data.member_ids}
                    onChange={(selected) => setData('member_ids', selected)}
                />
                <InputError message={errors.member_ids} />
            </div>
        </>
    );
}
