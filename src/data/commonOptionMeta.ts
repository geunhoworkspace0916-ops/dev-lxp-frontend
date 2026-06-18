export interface ChoiceOption {
    value: string;
    label: string;
    icon?: string;
}

export const FALLBACK_POSITION_OPTIONS: ChoiceOption[] = [
    { value: 'Frontend', label: 'Frontend' },
    { value: 'Backend', label: 'Backend' },
    { value: 'Fullstack', label: 'Fullstack' },
    { value: 'Devops', label: 'DevOps / Infra' },
    { value: 'AiMl', label: 'AI / ML' },
    { value: 'Mobile', label: 'Mobile' },
    { value: 'Design', label: 'UI / UX Design' },
    { value: 'Pm', label: 'Product Manager' },
    { value: 'Qa', label: 'QA / Test' },
    { value: 'Security', label: 'Security' },
    { value: 'Data', label: 'Data Engineering' },
];

export const FALLBACK_GOAL_OPTIONS: ChoiceOption[] = [
    { value: 'Job', label: 'Job prep' },
    { value: 'Improve', label: 'Skill growth' },
    { value: 'SideProject', label: 'Side project' },
    { value: 'Career', label: 'Career move' },
    { value: 'OpenSource', label: 'Open source' },
    { value: 'Leadership', label: 'Leadership' },
];

export const FALLBACK_STACK_OPTIONS: ChoiceOption[] = [
    { value: 'JavaScript', label: 'JavaScript', icon: 'JS' },
    { value: 'TypeScript', label: 'TypeScript', icon: 'TS' },
    { value: 'Python', label: 'Python', icon: 'PY' },
    { value: 'Java', label: 'Java', icon: 'JV' },
    { value: 'Kotlin', label: 'Kotlin', icon: 'KT' },
    { value: 'Go', label: 'Go', icon: 'GO' },
    { value: 'Cpp', label: 'C / C++', icon: 'C++' },
    { value: 'Cs', label: 'C# / .NET', icon: 'C#' },
    { value: 'Rust', label: 'Rust', icon: 'RS' },
    { value: 'Swift', label: 'Swift', icon: 'SW' },
    { value: 'Php', label: 'PHP', icon: 'PHP' },
    { value: 'Ruby', label: 'Ruby', icon: 'RB' },
    { value: 'Dart', label: 'Dart / Flutter', icon: 'DT' },
    { value: 'Sql', label: 'SQL', icon: 'SQL' },
    { value: 'Shell', label: 'Shell / Bash', icon: 'SH' },
    { value: 'Spring', label: 'Spring', icon: 'SPR' },
    { value: 'React', label: 'React', icon: 'RE' },
    { value: 'Nextjs', label: 'Next.js', icon: 'NX' },
    { value: 'Aws', label: 'AWS', icon: 'AWS' },
    { value: 'Other', label: 'Other', icon: 'OT' },
];

export function resolveChoiceOptions(
    ids: string[] | null | undefined,
    fallback: ChoiceOption[],
): ChoiceOption[] {
    if (!ids || ids.length === 0) {
        return fallback;
    }

    const byValue = new Map(fallback.map((option) => [option.value, option]));
    return ids.map((id) => byValue.get(id) ?? { value: id, label: id });
}
