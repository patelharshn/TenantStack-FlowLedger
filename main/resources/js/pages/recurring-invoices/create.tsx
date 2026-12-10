import RecurringForm from './form';
import { RecurringFormProps } from './types';

export default function Create(props: Omit<RecurringFormProps, 'recurring'>) {
    return <RecurringForm {...props} />;
}
