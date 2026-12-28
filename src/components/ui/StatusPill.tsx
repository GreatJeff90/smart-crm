type Tone = 'green' | 'amber' | 'gray' | 'blue' | 'red';

const TONE_CLASSES: Record<Tone, string> = {
  green: 'bg-[#edf5ef] text-[#43715c]',
  amber: 'bg-[#fff5e5] text-[#a77836]',
  gray: 'bg-[#f0f3f5] text-[#7c898e]',
  blue: 'bg-[#e8f1fb] text-[#37658f]',
  red: 'bg-[#fcebea] text-[#ab3838]',
};

export function StatusPill({
  label,
  tone = 'gray',
}: {
  label: string;
  tone?: Tone;
}) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-[5px] px-2 py-1 text-[10px] font-medium ${TONE_CLASSES[tone]}`}
    >
      {label}
    </span>
  );
}
