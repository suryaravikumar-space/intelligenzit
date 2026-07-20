interface Props {
  capabilities: string[];
}

export function CapabilitiesList({ capabilities }: Props) {
  return (
    <ul className="flex flex-wrap gap-2">
      {capabilities.map((capability) => (
        <li
          key={capability}
          className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-700 dark:border-nightmid dark:bg-white/5 dark:text-gray-300"
        >
          {capability}
        </li>
      ))}
    </ul>
  );
}
