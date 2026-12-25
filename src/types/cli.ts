export type CliCategoryId =
  | 'cluster'
  | 'pod'
  | 'workload'
  | 'networking'
  | 'config-storage'
  | 'yaml'
  | 'troubleshooting'
  | 'microk8s';

export type CliViewMode = 'common' | 'all';

export interface CliCategoryMeta {
  id: CliCategoryId;
  label: string;
}

export interface CliCommandItem {
  id: string;
  category: CliCategoryId;
  command: string;
  description: string;
  isCommon: boolean;
  exampleNote?: string;
}
