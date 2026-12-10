import { PaginatedData, ModalState, AuthContext, CreateProps } from '@/types/common';

export interface SimpleUser {
    id: number;
    name: string;
}

export interface Project {
    id: number;
    name: string;
    description?: string;
    color: string;
    status: 'active' | 'archived';
    start_date?: string;
    end_date?: string;
    owner_id?: number;
    owner?: SimpleUser | null;
    members?: SimpleUser[];
    member_ids: number[];
    tasks_count?: number;
    completed_tasks_count?: number;
    created_at: string;
}

export interface ProjectFormData {
    name: string;
    description: string;
    color: string;
    start_date: string;
    end_date: string;
    owner_id: string;
    member_ids: number[];
}

export interface CreateProjectProps extends CreateProps {
    users: SimpleUser[];
}

export interface EditProjectProps {
    project: Project;
    users: SimpleUser[];
    onSuccess: () => void;
}

export interface ProjectFilters {
    name: string;
    status: string;
    owner_id: string;
}

export type PaginatedProjects = PaginatedData<Project>;
export type ProjectModalState = ModalState<Project>;

export interface ProjectsIndexProps {
    projects: PaginatedProjects;
    users: SimpleUser[];
    auth: AuthContext;
    [key: string]: unknown;
}

export interface TaskLabel {
    id: number;
    name: string;
    color: string;
}

export interface TaskList {
    id: number;
    project_id: number;
    name: string;
    position: number;
    is_done: boolean;
}

export interface TaskComment {
    id: number;
    comment: string;
    user_id?: number;
    user?: SimpleUser | null;
    created_at: string;
}

export interface TaskAttachment {
    id: number;
    name: string;
    size: number;
    url: string;
}

export interface Task {
    id: number;
    project_id: number;
    task_list_id: number;
    title: string;
    description?: string;
    priority: 'low' | 'medium' | 'high' | 'urgent';
    status: 'open' | 'completed';
    due_date?: string;
    completed_at?: string;
    assigned_to?: number | null;
    assignee?: { name: string } | null;
    creator?: SimpleUser | null;
    labels: TaskLabel[];
    label_ids: number[];
    comments?: TaskComment[];
    attachments?: TaskAttachment[];
    project?: { id: number; name: string; color: string; status: string };
    task_list?: { id: number; name: string };
    [key: string]: any;
}

export interface TaskFormProject {
    id: number;
    name: string;
    lists: TaskList[];
    assignees: SimpleUser[];
}

export interface TaskFormData {
    project_id: string;
    task_list_id: string;
    title: string;
    description: string;
    priority: string;
    due_date: string;
    assigned_to: string;
    label_ids: number[];
}

export interface TaskFilters {
    title: string;
    project_id: string;
    priority: string;
    status: string;
    assigned_to: string;
}

export type TaskModalState = ModalState<Task>;

export interface ProjectShowProps {
    project: Project;
    lists: TaskList[];
    tasks: Task[];
    assignees: SimpleUser[];
    labels: TaskLabel[];
    users: SimpleUser[];
    auth: AuthContext;
    [key: string]: unknown;
}

export interface TasksIndexProps {
    tasks: PaginatedData<Task>;
    projects: TaskFormProject[];
    labels: TaskLabel[];
    auth: AuthContext;
    [key: string]: unknown;
}
